<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentTrackingRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        return [
            'tracking_number' => 'nullable|string|max:100',
            'event_type' => 'required|string|max:100',
            'status' => 'required|string|max:50',
            'location' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:100',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'source' => 'nullable|in:carrier_api,manual,email',
        ];
    }
}