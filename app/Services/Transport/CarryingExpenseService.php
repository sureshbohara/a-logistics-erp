<?php

namespace App\Services\Transport;

use App\Models\Transport\CarryingExpense;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CarryingExpenseService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $filterable = ['carrying_operation_id', 'job_id', 'expense_type'];
    protected array $relations  = ['carryingOperation', 'job', 'currency'];

    protected function model(): string
    {
        return CarryingExpense::class;
    }

  
    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            /** @var CarryingExpense $expense */
            $expense = parent::create($data);

            $amount = (float) $expense->base_amount;

            if ($amount > 0) {
                $this->createTransportJournalEntry(
                    reference: $expense,
                    entryType: 'carrying_expense',
                    linesConfig: [
                        [
                            'account_key' => 'carrying_expense',
                            'debit'       => $amount,
                            'credit'      => 0,
                            'description' => "Carrying — {$expense->expense_type}",
                        ],
                        [
                            'account_key' => 'payable',
                            'debit'       => 0,
                            'credit'      => $amount,
                            'description' => "Payable — {$expense->expense_type}",
                        ],
                    ],
                    meta: [
                        'entry_date'    => $expense->expense_date,
                        'currency_id'   => $expense->currency_id,
                        'exchange_rate' => $expense->exchange_rate ?? 1,
                        'description'   => "Carrying expense: {$expense->expense_type} — Operation #{$expense->carrying_operation_id}",
                    ]
                );
            }

            return $expense->load($this->relations);
        });
    }

   
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $this->reverseTransportJournalEntry($model, 'carrying_expense');
            $model = parent::update($model, $data);
            $amount = (float) $model->base_amount;

            if ($amount > 0) {
                $this->createTransportJournalEntry(
                    reference: $model,
                    entryType: 'carrying_expense',
                    linesConfig: [
                        ['account_key' => 'carrying_expense', 'debit' => $amount, 'credit' => 0],
                        ['account_key' => 'payable', 'debit' => 0, 'credit' => $amount],
                    ],
                    meta: [
                        'entry_date'    => $model->expense_date,
                        'currency_id'   => $model->currency_id,
                        'exchange_rate' => $model->exchange_rate ?? 1,
                    ]
                );
            }

            return $model->load($this->relations);
        });
    }

   
    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseTransportJournalEntry($model, 'carrying_expense');
            return parent::delete($model);
        });
    }

    public function getDropdownData(): array
    {
        return [
            'jobs'       => Job::active()->select('id', 'job_number', 'job_title')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}