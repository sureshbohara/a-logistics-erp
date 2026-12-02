<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class CustomsDeclarationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'declaration_number' => 'required|string|max:100',
            'declaration_date' => 'required|date',
            'customs_reference' => 'nullable|string|max:100',
            'declared_value' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'declaration_status' => 'required|in:draft,submitted,under_review,approved,rejected,amended',
            'remarks' => 'nullable|string',
        ];
    }
}