<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsItem;
use App\Models\Master\HsCode;
use App\Models\Organization\{Country, Currency};
use App\Services\BaseService;

class CustomsItemService extends BaseService
{
    protected array $filterable = ['customs_case_id'];
    protected array $relations  = ['customsCase', 'hsCodeRef', 'countryOfOrigin', 'currency'];

    protected function model(): string
    {
        return CustomsItem::class;
    }

    // public function getDropdownData(): array
    // {
    //     return [
    //         'hsCodes'   => HsCode::active()->select('id', 'hs_code', 'description')->get(),
    //         'countries' => Country::active()->select('id', 'country_name')->get(),
    //         'currencies'=> Currency::active()->select('id', 'code', 'name')->get(),
    //     ];
    // }
}