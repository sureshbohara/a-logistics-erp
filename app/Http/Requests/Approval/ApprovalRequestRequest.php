<?php

namespace App\Http\Requests\Approval;

use Illuminate\Foundation\Http\FormRequest;

class ApprovalRequestRequest extends FormRequest
{
 
    public function authorize(): bool
    {
        return true;
    }

 
    public function rules(): array
    {
        return [
            'document_type' => [
                'required',
                'string',
                'max:100',
            ],
            'document_id' => [
                'required',
                'uuid',
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:5000',
            ],
        ];
    }
}