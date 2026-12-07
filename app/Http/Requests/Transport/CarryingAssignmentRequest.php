<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class CarryingAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'employee_id'     => 'required|uuid|exists:employees,id',
            'assignment_role' => 'required|string|max:50',
            'hours_worked'    => 'nullable|numeric|min:0',
            'rate_per_hour'   => 'nullable|numeric|min:0',
            'total_amount'    => 'nullable|numeric|min:0',
            'status'          => 'required|in:assigned,in_progress,completed,cancelled',
            'completed_at'    => 'nullable|date', 
            'remarks'         => 'nullable|string',
        ];
    }
}