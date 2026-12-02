<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class FreightRateRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'shipment_mode' => 'required|in:air,sea,land,multimodal',
            'origin_location_id' => 'required|uuid|exists:locations,id',
            'destination_location_id' => 'required|uuid|exists:locations,id',
            'container_type' => 'nullable|string|max:30',
            'rate_basis' => 'required|in:per_kg,per_cbm,per_container,per_shipment,per_trip',
            'rate' => 'required|numeric|min:0',
            'min_charge' => 'nullable|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'transit_days' => 'nullable|integer|min:0',
            'valid_from' => 'required|date',
            'valid_to' => 'nullable|date|after_or_equal:valid_from',
            'is_active' => 'boolean',
            'remarks' => 'nullable|string',
        ];
    }
}