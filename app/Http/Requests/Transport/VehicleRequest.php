<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VehicleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('vehicle')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'vehicle_number' => ['required', 'string', 'max:30',
                Rule::unique('vehicles', 'vehicle_number')->ignore($id)->where('tenant_id', $tenantId)],
            'vehicle_type' => 'required|string|max:50',
            'vehicle_category' => 'nullable|string|max:50',
            'brand' => 'nullable|string|max:100',
            'model' => 'nullable|string|max:100',
            'manufacture_year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'chassis_number' => 'nullable|string|max:100',
            'engine_number' => 'nullable|string|max:100',
            'capacity_kg' => 'nullable|numeric|min:0',
            'capacity_cbm' => 'nullable|numeric|min:0',
            'registration_date' => 'nullable|date',
            'registration_expiry' => 'nullable|date',
            'insurance_expiry' => 'nullable|date',
            'fitness_certificate_expiry' => 'nullable|date',
            'ownership_type' => 'required|in:owned,rented,leased,attached',
            'owner_name' => 'nullable|string|max:255',
            'owner_contact' => 'nullable|string|max:30',
            'status' => 'required|in:active,inactive,maintenance,retired',
            'remarks' => 'nullable|string',
        ];
    }
}