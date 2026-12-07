<?php

namespace App\Services\Transport;

use App\Models\Transport\TransportationExpense;
use App\Models\Jobs\Job;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Support\Facades\{Auth, DB};

class TransportationExpenseService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $searchable = ['expense_type', 'description'];
    protected array $filterable = ['status', 'job_id', 'expense_type'];
    protected array $relations  = ['job', 'trip', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return TransportationExpense::class;
    }

    public function approve(TransportationExpense $expense): TransportationExpense
    {
        return DB::transaction(function () use ($expense) {
            $expense->update([
                'status'      => 'approved',
                'approved_by' => Auth::id(),
                'approved_at' => now(),
            ]);

            $amount = (float) $expense->base_amount;

            if ($amount > 0) {
                $this->createTransportJournalEntry(
                    reference: $expense,
                    entryType: 'expense_approval',
                    linesConfig: [
                        [
                            'account_key' => $this->mapExpenseAccountKey($expense->expense_type),
                            'debit'       => $amount,
                            'credit'      => 0,
                            'description' => "Transport expense — {$expense->expense_type}",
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
                        'branch_id'     => null,
                        'description'   => "Transport expense approved: {$expense->expense_type}",
                    ]
                );
            }

            return $expense->refresh();
        });
    }

  
    public function reject(TransportationExpense $expense): TransportationExpense
    {
        return DB::transaction(function () use ($expense) {
            $this->reverseTransportJournalEntry($expense, 'expense_approval');

            $expense->update([
                'status'      => 'rejected',
                'approved_by' => Auth::id(),
                'approved_at' => now(),
            ]);

            return $expense->refresh();
        });
    }

 
    protected function mapExpenseAccountKey(string $expenseType): string
    {
        return match ($expenseType) {
            'fuel'        => 'fuel_expense',
            'maintenance' => 'maintenance_expense',
            'carrying'    => 'carrying_expense',
            default       => 'transport_expense',
        };
    }

    public function getDropdownData(): array
    {
        return [
            'jobs'       => Job::active()->select('id', 'job_number', 'job_title')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}