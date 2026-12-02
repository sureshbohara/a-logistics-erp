<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsPayment;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class CustomsPaymentService extends BaseService
{
    protected array $filterable = ['customs_case_id', 'payment_status', 'payment_type'];
    protected array $relations  = ['customsCase', 'currency'];

    protected function model(): string
    {
        return CustomsPayment::class;
    }

    // public function getDropdownData(): array
    // {
    //     return [
    //         'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
    //     ];
    // }
}