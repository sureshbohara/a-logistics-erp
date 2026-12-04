<?php

namespace App\Http\Requests\Approval;

use Illuminate\Foundation\Http\FormRequest;


class ApprovalWorkflowRequest extends FormRequest
{
  
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'workflow_name' => [
                'required',
                'string',
                'max:255',
            ],
            'document_type' => [
                'required',
                'string',
                'max:100',
            ],
            'description' => [
                'nullable',
                'string',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ];
    }
}