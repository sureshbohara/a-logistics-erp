<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BankAccountRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('bank_account')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'bank_id' => 'required|uuid|exists:banks,id',
            'account_name' => 'required|string|max:255',
            'account_number' => ['required', 'string', 'max:50',
                Rule::unique('bank_accounts', 'account_number')->ignore($id)->where('tenant_id', $tenantId)],
            'account_type' => 'required|in:current,savings,fd,od',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'opening_balance' => 'nullable|numeric',
            'chart_of_account_id' => 'nullable|uuid|exists:chart_of_accounts,id',
            'is_default' => 'boolean',
            'is_active' => 'boolean',
            'iban' => 'nullable|string|max:50',
            'branch_address' => 'nullable|string|max:500',
            'notes' => 'nullable|string',
        ];
    }
}