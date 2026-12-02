<?php
namespace App\Services\Finance;
use App\Models\Finance\{BankAccount, Bank, ChartOfAccount};
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;

class BankAccountService extends BaseService {

    protected array $searchable = ['account_name', 'account_number', 'iban'];

    protected array $filterable = ['is_active', 'is_default', 'bank_id', 'branch_id', 'currency_id'];

    protected array $relations  = ['bank', 'branch', 'currency', 'chartOfAccount'];

    protected function model(): string { return BankAccount::class; }


    public function getDropdownData(): array {
        return [
            'banks' => Bank::active()->select('id', 'bank_name', 'bank_code')->get(),
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
            'accounts' => ChartOfAccount::active()->select('id', 'account_code', 'account_name')->get(),
        ];
    }

}