<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TripRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('trip')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'trip_number' => ['nullable', 'string', 'max:50',
                Rule::unique('trips', 'trip_number')->ignore($id)->where('tenant_id', $tenantId)],
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'shipment_id' => 'nullable|uuid|exists:shipments,id',
            'vehicle_id' => 'required|uuid|exists:vehicles,id',
            'driver_id' => 'required|uuid|exists:drivers,id',
            'helper_id' => 'nullable|uuid|exists:employees,id',
            'origin' => 'required|string|max:255',
            'destination' => 'required|string|max:255',
            'route_details' => 'nullable|string',
            'start_date' => 'nullable|date',
            'expected_end_date' => 'nullable|date|after_or_equal:start_date',
            'actual_end_date' => 'nullable|date|after_or_equal:start_date',
            'starting_odometer' => 'nullable|numeric|min:0',
            'ending_odometer' => 'nullable|numeric|min:0',
            'distance_km' => 'nullable|numeric|min:0',
            'cargo_weight' => 'nullable|numeric|min:0',
            'cargo_packages' => 'nullable|integer|min:0',
            'trip_type' => 'required|in:single,round_trip,multi_drop',
            'status' => 'required|in:scheduled,in_progress,paused,completed,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}