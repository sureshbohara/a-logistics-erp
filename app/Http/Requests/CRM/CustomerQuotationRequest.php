<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomerQuotationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('customer_quotation')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'quotation_number' => [
                'nullable', 'string', 'max:50',
                Rule::unique('customer_quotations', 'quotation_number')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'customer_id' => 'required|uuid|exists:customers,id',
            'lead_id' => 'nullable|uuid|exists:leads,id',
            'service_type' => 'required|string|max:100',
            'shipment_mode' => 'nullable|in:air,sea,land,multimodal',
            'origin_location_id' => 'nullable|uuid|exists:locations,id',
            'destination_location_id' => 'nullable|uuid|exists:locations,id',
            'incoterm' => 'nullable|string|max:20',
            'cargo_description' => 'nullable|string',
            'gross_weight' => 'nullable|numeric|min:0',
            'volume_cbm' => 'nullable|numeric|min:0',
            'quotation_date' => 'required|date',
            'valid_until' => 'nullable|date|after_or_equal:quotation_date',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'payment_term_id' => 'nullable|uuid|exists:payment_terms,id',
            'sales_person_id' => 'nullable|uuid|exists:employees,id',
            'status' => 'required|in:draft,sent,accepted,rejected,expired,converted',
            'terms' => 'nullable|string',
            'remarks' => 'nullable|string',
            'items' => 'nullable|array',
            'items.*.charge_code_id' => 'nullable|uuid|exists:charge_codes,id',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
            'items.*.tax_id' => 'nullable|uuid|exists:tax_rates,id',
            'items.*.tax_rate' => 'nullable|numeric|min:0',
        ];
    }
}