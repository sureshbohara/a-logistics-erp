<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class VehicleMaintenanceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'vehicle_id' => 'required|uuid|exists:vehicles,id',
            'maintenance_type' => 'required|string|max:100',
            'description' => 'nullable|string',
            'service_provider' => 'nullable|string|max:200',
            'maintenance_date' => 'required|date',
            'next_service_date' => 'nullable|date|after_or_equal:maintenance_date',
            'next_service_km' => 'nullable|integer|min:0',
            'odometer_reading' => 'nullable|numeric|min:0',
            'total_cost' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'invoice_number' => 'nullable|string|max:100',
            'invoice_file_key' => 'nullable|string',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}