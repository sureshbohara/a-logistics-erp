<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsDutyTax;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use App\Services\Customs\Concerns\CreatesCustomsJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CustomsDutyTaxService extends BaseService
{
    use CreatesCustomsJournalEntry;

    protected array $filterable = ['customs_case_id', 'tax_type'];
    protected array $relations  = ['customsCase', 'customsItem', 'currency'];

    protected function model(): string
    {
        return CustomsDutyTax::class;
    }


    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $tax = parent::create($data);

            $amount = (float) $tax->base_tax_amount;

            if ($amount > 0) {
                $this->createCustomsJournalEntry(
                    reference: $tax,
                    entryType: 'duty_tax_accrual',
                    linesConfig: [
                        [
                            'account_key' => $this->mapTaxAccountKey($tax->tax_type),
                            'debit'       => $amount,
                            'credit'      => 0,
                            'description' => "Duty/Tax — {$tax->tax_type}",
                        ],
                        [
                            'account_key' => 'customs_payable',
                            'debit'       => 0,
                            'credit'      => $amount,
                            'description' => 'Customs payable — ' . ($tax->customsCase?->case_number ?? ''),
                        ],
                    ],
                    meta: [
                        'entry_date'    => $tax->calculation_date,
                        'currency_id'   => $tax->currency_id,
                        'exchange_rate' => $tax->exchange_rate ?? 1,
                        'description'   => "Customs duty/tax: {$tax->tax_type} — Case #{$tax->customsCase?->case_number}",
                    ]
                );
            }

            return $tax->load($this->relations);
        });
    }


    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $this->reverseCustomsJournalEntry($model, 'duty_tax_accrual');

            $model = parent::update($model, $data);

            $amount = (float) $model->base_tax_amount;

            if ($amount > 0) {
                $this->createCustomsJournalEntry(
                    reference: $model,
                    entryType: 'duty_tax_accrual',
                    linesConfig: [
                        [
                            'account_key' => $this->mapTaxAccountKey($model->tax_type),
                            'debit'       => $amount,
                            'credit'      => 0,
                        ],
                        [
                            'account_key' => 'customs_payable',
                            'debit'       => 0,
                            'credit'      => $amount,
                        ],
                    ],
                    meta: [
                        'entry_date'    => $model->calculation_date,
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
            $this->reverseCustomsJournalEntry($model, 'duty_tax_accrual');
            return parent::delete($model);
        });
    }

  
    protected function mapTaxAccountKey(string $taxType): string
    {
        return match (strtolower($taxType)) {
            'vat', 'sales_tax'       => 'vat_expense',
            default                  => 'customs_duty_expense',
        };
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),
        ];
    }
}