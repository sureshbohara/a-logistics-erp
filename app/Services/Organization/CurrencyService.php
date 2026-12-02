<?php

namespace App\Services\Organization;

use App\Models\Organization\Currency;
use App\Services\BaseService;

class CurrencyService extends BaseService
{
    protected array $searchable = ['code', 'name'];
    protected array $filterable = ['is_active'];

    protected function model(): string
    {
        return Currency::class;
    }
}