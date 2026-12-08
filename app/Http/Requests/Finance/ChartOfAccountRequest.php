<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChartOfAccountRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('chart_of_account')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'parent_id' => 'nullable|uuid|exists:chart_of_accounts,id',
            'account_code' => ['required', 'string', 'max:50',
                Rule::unique('chart_of_accounts', 'account_code')->ignore($id)->where('tenant_id', $tenantId)],
            'account_name' => 'required|string|max:255',
            'account_type' => 'required|in:asset,liability,equity,revenue,expense',
            'account_group' => 'nullable|in:current_asset,fixed_asset,current_liability,long_term_liability,capital,income,cogs,operating_expense,other_income,other_expense',
            'is_group' => 'boolean',
            'is_bank_account' => 'boolean',
            'is_active' => 'boolean',
            'opening_balance' => 'nullable|numeric',
            'current_balance' => 'nullable|numeric',
            'opening_balance_type' => 'required|in:debit,credit',
            'description' => 'nullable|string',
        ];
    }
}