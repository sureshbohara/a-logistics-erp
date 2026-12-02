<?php

namespace App\Services\HR;

use App\Models\HR\EmployeeBankDetail;
use App\Models\Finance\{Bank, BankAccount};
use App\Models\Organization\Employee;
use App\Services\BaseService;

class EmployeeBankDetailService extends BaseService
{
    protected array $filterable = ['employee_id', 'is_primary', 'is_active'];
    protected array $relations  = ['employee', 'bank', 'bankAccount'];

    protected function model(): string
    {
        return EmployeeBankDetail::class;
    }

    public function getDropdownData(): array
    {
        return [
            'employees'    => Employee::active()->select('id', 'first_name', 'last_name')->get(),
            'banks'        => Bank::active()->select('id', 'bank_name')->get(),
            'bankAccounts' => BankAccount::active()->select('id', 'account_name', 'account_number')->get(),
        ];
    }
}