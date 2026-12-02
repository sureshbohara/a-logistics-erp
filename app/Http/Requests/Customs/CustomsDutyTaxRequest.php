<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class CustomsDutyTaxRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'customs_item_id' => 'nullable|uuid|exists:customs_items,id',
            'tax_type' => 'required|string|max:100',
            'hs_code' => 'nullable|string|max:20',
            'taxable_value' => 'required|numeric|min:0',
            'tax_rate' => 'required|numeric|min:0',
            'rate_type' => 'required|in:percentage,fixed,specific',
            'tax_amount' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'calculation_date' => 'required|date',
            'calculation_notes' => 'nullable|string',
        ];
    }
}