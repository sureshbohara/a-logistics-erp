<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class VehicleAssignmentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'vehicle_id' => 'required|uuid|exists:vehicles,id',
            'driver_id' => 'required|uuid|exists:drivers,id',
            'trip_id' => 'nullable|uuid|exists:trips,id',
            'status' => 'required|in:active,released,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}