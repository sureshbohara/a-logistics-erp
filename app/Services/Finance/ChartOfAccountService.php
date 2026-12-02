<?php
namespace App\Services\Finance;
use App\Models\Finance\ChartOfAccount;
use App\Services\BaseService;

class ChartOfAccountService extends BaseService {

    protected array $searchable = ['account_code', 'account_name'];

    protected array $filterable = ['account_type', 'account_group', 'is_active', 'parent_id'];

    protected array $relations  = ['parent'];

    protected function model(): string { return ChartOfAccount::class; }

    public function getDropdownData(): array {
        return ['parents' => ChartOfAccount::active()->where('is_group', true)->select('id', 'account_code', 'account_name')->get()];
    }
    
}