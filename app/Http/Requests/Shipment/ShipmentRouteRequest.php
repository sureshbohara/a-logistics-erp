<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentRouteRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        return [
            'sequence' => 'required|integer|min:1',
            'transport_mode' => 'required|string|max:50',
            'origin_location_id' => 'nullable|uuid|exists:locations,id',
            'destination_location_id' => 'nullable|uuid|exists:locations,id',
            'origin' => 'nullable|string|max:255',
            'destination' => 'nullable|string|max:255',
            'departure_date' => 'nullable|date',
            'arrival_date' => 'nullable|date|after_or_equal:departure_date',
            'carrier_id' => 'nullable|uuid|exists:suppliers,id',
            'carrier_reference' => 'nullable|string|max:100',
            'remarks' => 'nullable|string',
        ];
    }
}