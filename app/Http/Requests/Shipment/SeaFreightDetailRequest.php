<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class SeaFreightDetailRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'shipping_line' => 'required|string|max:255',
            'vessel_name' => 'nullable|string|max:255',
            'voyage_number' => 'nullable|string|max:50',
            'bill_of_lading_number' => 'nullable|string|max:100',
            'master_bl_number' => 'nullable|string|max:100',
            'house_bl_number' => 'nullable|string|max:100',
            'container_count' => 'nullable|integer|min:0',
            'container_type' => 'nullable|string|max:30',
            'loading_port' => 'required|string|max:100',
            'discharge_port' => 'required|string|max:100',
            'transit_port' => 'nullable|string|max:100',
            'etd' => 'nullable|date',
            'eta' => 'nullable|date',
            'atd' => 'nullable|date',
            'ata' => 'nullable|date',
        ];
    }
}