<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;

class ExchangeRateRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'from_currency_id' => 'required|uuid|exists:currencies,id|different:to_currency_id',
            'to_currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'required|numeric|min:0',
            'effective_date' => 'required|date',
            'source' => 'nullable|string|max:100',
        ];
    }
}