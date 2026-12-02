<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsDeclaration;
use App\Models\Organization\Currency;
use App\Services\BaseService;

class CustomsDeclarationService extends BaseService
{
    protected array $filterable = ['customs_case_id', 'declaration_status'];
    protected array $relations  = ['customsCase', 'currency', 'submittedBy', 'approvedBy'];

    protected function model(): string
    {
        return CustomsDeclaration::class;
    }

    // public function getDropdownData(): array
    // {
    //     return [
    //         'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
    //     ];
    // }
}