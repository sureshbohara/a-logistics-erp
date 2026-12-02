<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class EmployeeBankDetailRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'employee_id' => 'required|uuid|exists:employees,id',
            'bank_id' => 'nullable|uuid|exists:banks,id',
            'account_name' => 'required|string|max:255',
            'account_number' => 'required|string|max:50',
            'branch_name' => 'nullable|string|max:255',
            'ifsc_code' => 'nullable|string|max:20',
            'is_primary' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}