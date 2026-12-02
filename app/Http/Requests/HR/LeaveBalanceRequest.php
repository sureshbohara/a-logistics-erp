<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class LeaveBalanceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'employee_id' => 'required|uuid|exists:employees,id',
            'leave_type_id' => 'required|uuid|exists:leave_types,id',
            'year' => 'required|integer|min:2000|max:2100',
            'allocated' => 'nullable|numeric|min:0',
            'used' => 'nullable|numeric|min:0',
            'pending' => 'nullable|numeric|min:0',
            'available' => 'nullable|numeric|min:0',
            'carried_forward' => 'nullable|numeric|min:0',
        ];
    }
}