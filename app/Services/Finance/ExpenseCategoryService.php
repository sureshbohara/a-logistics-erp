<?php

namespace App\Services\Finance;

use App\Models\Finance\{ExpenseCategory, ChartOfAccount};
use App\Services\BaseService;

class ExpenseCategoryService extends BaseService
{
    protected array $searchable = ['category_code', 'category_name'];
    protected array $filterable = ['is_active', 'parent_id'];
    protected array $relations  = ['parent', 'expenseAccount'];

    protected function model(): string
    {
        return ExpenseCategory::class;
    }

    public function getDropdownData(): array
    {
        return [
            'parents'  => ExpenseCategory::active()->select('id', 'category_code', 'category_name')->get(),
            'accounts' => ChartOfAccount::active()->select('id', 'account_code', 'account_name')->get(),
        ];
    }
}