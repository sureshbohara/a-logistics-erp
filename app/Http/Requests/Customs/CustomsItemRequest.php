<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class CustomsItemRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'item_sequence' => 'required|integer|min:1',
            'item_description' => 'required|string',
            'hs_code' => 'required|string|max:20',
            'hs_code_id' => 'nullable|uuid|exists:hs_codes,id',
            'country_of_origin_id' => 'nullable|uuid|exists:countries,id',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:30',
            'unit_value' => 'required|numeric|min:0',
            'total_value' => 'nullable|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'gross_weight' => 'nullable|numeric|min:0',
            'net_weight' => 'nullable|numeric|min:0',
            'remarks' => 'nullable|string',
        ];
    }
}