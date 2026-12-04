<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExpenseRequest extends FormRequest 
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array 
    {
        $id = $this->route('expense')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'expense_number' => [
                'nullable', 'string', 'max:50', 
                Rule::unique('expenses', 'expense_number')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'employee_id' => 'required|uuid|exists:employees,id',
            'category_id' => 'nullable|uuid|exists:expense_categories,id',
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'department_id' => 'nullable|uuid|exists:departments,id',
            'expense_date' => 'required|date',
            'expense_type' => 'required|string|max:50',
            'description' => 'nullable|string',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'status' => 'required|in:draft,submitted,approved,rejected,paid,cancelled',
            
        
            'items' => 'required|array|min:1',
            'items.*.item_description' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'required|string|max:30',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.receipt_number' => 'nullable|string|max:100',
            'items.*.receipt_date' => 'nullable|date',
            'items.*.remarks' => 'nullable|string|max:500',
        ];
    }
}