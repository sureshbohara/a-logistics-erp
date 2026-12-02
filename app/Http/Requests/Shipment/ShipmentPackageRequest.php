<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentPackageRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        return [
            'container_id' => 'nullable|uuid|exists:shipment_containers,id',
            'package_type' => 'required|string|max:50',
            'quantity' => 'required|integer|min:1',
            'package_mark' => 'nullable|string|max:100',
            'length' => 'nullable|numeric|min:0',
            'width' => 'nullable|numeric|min:0',
            'height' => 'nullable|numeric|min:0',
            'weight' => 'required|numeric|min:0', 
            'volume_cbm' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
            'hs_code' => 'nullable|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'weight.required' => 'Package weight is required.',
            'quantity.min' => 'Quantity must be at least 1.',
        ];
    }
}