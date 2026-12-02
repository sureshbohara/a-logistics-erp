<?php
namespace App\Services\Finance;
use App\Models\Finance\Bank;
use App\Models\Organization\Country;
use App\Services\BaseService;

class BankService extends BaseService {

    protected array $searchable = ['bank_name', 'bank_code', 'swift_code'];

    protected array $filterable = ['is_active', 'country_id'];

    protected array $relations  = ['country'];

    protected function model(): string { return Bank::class; }

    public function getDropdownData(): array {
        return ['countries' => Country::active()->select('id', 'country_name')->get()];
    }
    
}