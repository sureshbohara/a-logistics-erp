<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class LeaveRequestRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'employee_id'   => 'required|uuid|exists:employees,id',
            'leave_type_id' => 'required|uuid|exists:leave_types,id',
            'from_date'     => 'required|date',
            'to_date'       => 'required|date|after_or_equal:from_date',
            'reason'        => 'required|string',
            'status'        => 'nullable|in:draft,pending,approved,rejected,cancelled',
            'attachment_key' => 'nullable|string|max:255',

        ];
    }

    public function messages(): array
    {
        return [
            'to_date.after_or_equal' => 'End date must be after or equal to start date.',
        ];
    }
}