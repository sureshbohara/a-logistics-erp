<?php

namespace App\Services\Organization;

use App\Models\Organization\{ExchangeRate, Currency};
use App\Services\BaseService;

class ExchangeRateService extends BaseService
{
    protected array $filterable = ['from_currency_id', 'to_currency_id'];
    protected array $relations  = ['fromCurrency', 'toCurrency'];
    protected string $defaultSort = 'effective_date';

    protected function model(): string
    {
        return ExchangeRate::class;
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}