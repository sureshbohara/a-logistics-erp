<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class FreightCostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'supplier_id'    => 'nullable|uuid|exists:suppliers,id',
            'cost_type'      => 'required|string|max:100',
            'description'    => 'nullable|string',
            'amount'         => 'required|numeric|min:0',
            'currency_id'    => 'required|uuid|exists:currencies,id',
            'exchange_rate'  => 'nullable|numeric|min:0.000001',
            'cost_date'      => 'required|date',
            'invoice_number' => 'nullable|string|max:100',
            'status'         => 'required|in:pending,approved,invoiced,paid,cancelled',
        ];
    }
}