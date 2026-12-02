<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class AirFreightDetailRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'airline_name' => 'required|string|max:255',
            'airline_code' => 'nullable|string|max:20',
            'awb_number' => 'nullable|string|max:50',
            'master_awb_number' => 'nullable|string|max:50',
            'house_awb_number' => 'nullable|string|max:50',
            'flight_number' => 'nullable|string|max:30',
            'airport_of_departure' => 'nullable|string|max:10',
            'airport_of_destination' => 'nullable|string|max:10',
            'chargeable_weight' => 'nullable|numeric|min:0',
            'weight_charge' => 'nullable|numeric|min:0',
            'valuation_charge' => 'nullable|numeric|min:0',
            'flight_date' => 'nullable|date',
        ];
    }
}