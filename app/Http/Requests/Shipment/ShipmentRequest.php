<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ShipmentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('shipment')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'shipment_number' => ['nullable', 'string', 'max:50',
                Rule::unique('shipments', 'shipment_number')->ignore($id)->where('tenant_id', $tenantId)],
            'job_id' => 'required|uuid|exists:jobs,id',
            'shipment_mode' => 'required|in:air,sea,land,multimodal',
            'customer_id' => 'required|uuid|exists:customers,id',
            'shipper_name' => 'nullable|string|max:255',
            'shipper_contact' => 'nullable|string|max:100',
            'shipper_address' => 'nullable|string',
            'consignee_name' => 'nullable|string|max:255',
            'consignee_contact' => 'nullable|string|max:100',
            'consignee_address' => 'nullable|string',
            'origin_country_id' => 'nullable|uuid|exists:countries,id',
            'destination_country_id' => 'nullable|uuid|exists:countries,id',
            'origin_location_id' => 'nullable|uuid|exists:locations,id',
            'destination_location_id' => 'nullable|uuid|exists:locations,id',
            'origin_location_name' => 'nullable|string|max:255',
            'destination_location_name' => 'nullable|string|max:255',
            'cargo_description' => 'nullable|string',
            'total_packages' => 'nullable|integer|min:0',
            'gross_weight' => 'nullable|numeric|min:0',
            'net_weight' => 'nullable|numeric|min:0',
            'chargeable_weight' => 'nullable|numeric|min:0',
            'volume_cbm' => 'nullable|numeric|min:0',
            'incoterm' => 'nullable|string|max:20',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'declared_value' => 'nullable|numeric|min:0',
            'estimated_departure' => 'nullable|date',
            'estimated_arrival' => 'nullable|date',
            'actual_departure' => 'nullable|date',
            'actual_arrival' => 'nullable|date',
            'status' => 'required|in:draft,booked,in_transit,arrived,customs_hold,delivered,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}