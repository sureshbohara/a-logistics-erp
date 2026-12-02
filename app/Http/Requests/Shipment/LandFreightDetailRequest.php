<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class LandFreightDetailRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'carrier_name' => 'required|string|max:255',
            'vehicle_number' => 'nullable|string|max:30',
            'driver_name' => 'nullable|string|max:255',
            'driver_phone' => 'nullable|string|max:30',
            'driver_license' => 'nullable|string|max:50',
            'consignment_number' => 'nullable|string|max:100',
            'lr_number' => 'nullable|string|max:100',
            'border_point' => 'nullable|string|max:100',
            'route_details' => 'nullable|string',
            'departure_date' => 'nullable|date',
            'arrival_date' => 'nullable|date',
        ];
    }
}