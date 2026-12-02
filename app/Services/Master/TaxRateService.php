<?php

namespace App\Services\Master;

use App\Models\Master\TaxRate;
use App\Services\BaseService;

class TaxRateService extends BaseService
{
    protected array $searchable = ['tax_name', 'tax_code'];
    protected array $filterable = ['is_active', 'tax_type'];

    protected function model(): string
    {
        return TaxRate::class;
    }
}