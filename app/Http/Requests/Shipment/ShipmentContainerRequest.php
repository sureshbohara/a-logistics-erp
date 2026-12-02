<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentContainerRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'container_number' => 'required|string|max:30',
            'container_type'   => 'required|string|max:30',
            'seal_number'      => 'nullable|string|max:50',
            'size'             => 'nullable|string|max:20',
            'tare_weight'      => 'nullable|numeric|min:0',
            'gross_weight'     => 'nullable|numeric|min:0',
            'max_payload'      => 'nullable|numeric|min:0',
            'status'           => 'required|in:empty,loaded,in_transit,at_port,delivered,returned',
            'remarks'          => 'nullable|string',
        ];
    }
}