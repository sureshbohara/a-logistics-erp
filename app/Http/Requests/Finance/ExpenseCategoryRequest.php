<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExpenseCategoryRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('expense_category')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'parent_id' => 'nullable|uuid|exists:expense_categories,id',
            'category_code' => ['required', 'string', 'max:50',
                Rule::unique('expense_categories', 'category_code')->ignore($id)->where('tenant_id', $tenantId)],
            'category_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'expense_account_id' => 'nullable|uuid|exists:chart_of_accounts,id',
            'is_active' => 'boolean',
        ];
    }
}