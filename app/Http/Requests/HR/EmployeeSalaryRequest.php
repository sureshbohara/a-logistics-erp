<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class EmployeeSalaryRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'employee_id' => 'required|uuid|exists:employees,id',
            'salary_component_id' => 'required|uuid|exists:salary_components,id',
            'amount' => 'required|numeric|min:0',
            'effective_from' => 'required|date',
            'effective_to' => 'nullable|date|after_or_equal:effective_from',
            'is_active' => 'sometimes|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'employee_id.exists' => 'Selected employee does not exist.',
            'salary_component_id.exists' => 'Selected salary component does not exist.',
            'effective_to.after_or_equal' => 'End date must be after or equal to start date.',
        ];
    }
}