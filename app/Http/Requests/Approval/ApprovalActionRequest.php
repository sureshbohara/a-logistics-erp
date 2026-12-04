<?php

namespace App\Http\Requests\Approval;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApprovalActionRequest extends FormRequest
{

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'decision' => [
                'required',
                Rule::in([
                    'approved',
                    'rejected',
                    'returned',
                ]),
            ],
            'comments' => [
                'nullable',
                'string',
                'required_if:decision,rejected',
                'required_if:decision,returned',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'decision.required' => 'Please select a decision.',
            'decision.in' => 'The selected decision is invalid.',
            'comments.required_if' => 'Comments are required when rejecting or returning a request.',
        ];
    }
}