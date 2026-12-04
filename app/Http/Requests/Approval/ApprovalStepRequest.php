<?php

namespace App\Http\Requests\Approval;

use Illuminate\Foundation\Http\FormRequest;

class ApprovalStepRequest extends FormRequest
{
  
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'step_order' => [
                'required',
                'integer',
                'min:1',
            ],
            'step_name' => [
                'required',
                'string',
                'max:255',
            ],
            'role_id' => [
                'nullable',
                'uuid',
                'exists:roles,id',
            ],
            'department_id' => [
                'nullable',
                'uuid',
                'exists:departments,id',
            ],
            'specific_user_id' => [
                'nullable',
                'uuid',
                'exists:users,id',
            ],
            'is_mandatory' => [
                'sometimes',
                'boolean',
            ],
            'min_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'max_amount' => [
                'nullable',
                'numeric',
                'gte:min_amount',
            ],
            'sla_hours' => [
                'nullable',
                'integer',
                'min:0',
            ],
        ];
    }
}