<?php

namespace App\Services\Master;

use App\Models\Master\PaymentTerm;
use App\Services\BaseService;

class PaymentTermService extends BaseService
{
    protected array $searchable = ['term_name', 'term_code'];
    protected array $filterable = ['is_active'];

    protected function model(): string
    {
        return PaymentTerm::class;
    }
}