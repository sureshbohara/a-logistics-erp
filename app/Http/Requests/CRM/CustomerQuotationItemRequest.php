<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class CustomerQuotationItemRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'quotation_id' => 'required|uuid|exists:customer_quotations,id',
            'charge_code_id' => 'nullable|uuid|exists:charge_codes,id',
            'item_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:30',
            'unit_price' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'tax_id' => 'nullable|uuid|exists:tax_rates,id',
            'tax_rate' => 'nullable|numeric|min:0',
        ];
    }
}