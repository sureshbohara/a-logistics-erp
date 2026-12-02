<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsDutyTax;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class CustomsDutyTaxService extends BaseService
{
    protected array $filterable = ['customs_case_id', 'tax_type'];
    protected array $relations  = ['customsCase', 'customsItem', 'currency'];

    protected function model(): string
    {
        return CustomsDutyTax::class;
    }

    // public function getDropdownData(): array
    // {
    //     return [
    //         'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
    //     ];
    // }
}