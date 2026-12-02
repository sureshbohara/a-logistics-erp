<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentBookingRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'booking_number' => 'required|string|max:100',
            'carrier_id' => 'required|uuid|exists:suppliers,id',
            'carrier_reference' => 'nullable|string|max:100',
            'booking_date' => 'required|date',
            'departure_date' => 'nullable|date',
            'arrival_date' => 'nullable|date',
            'origin_port' => 'nullable|string|max:100',
            'destination_port' => 'nullable|string|max:100',
            'origin_airport' => 'nullable|string|max:10',
            'destination_airport' => 'nullable|string|max:10',
            'booking_status' => 'required|in:pending,confirmed,cancelled,completed',
            'remarks' => 'nullable|string',
        ];
    }
}