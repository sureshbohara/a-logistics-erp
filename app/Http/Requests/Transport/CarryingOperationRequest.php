<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CarryingOperationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('carrying_operation')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'carrying_number' => ['nullable', 'string', 'max:50',
                Rule::unique('carrying_operations', 'carrying_number')->ignore($id)->where('tenant_id', $tenantId)],
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'shipment_id' => 'nullable|uuid|exists:shipments,id',
            'cargo_description' => 'nullable|string',
            'package_count' => 'nullable|integer|min:0',
            'total_weight' => 'nullable|numeric|min:0',
            'total_volume_cbm' => 'nullable|numeric|min:0',
            'origin' => 'required|string|max:255',
            'destination' => 'nullable|string|max:255',
            'assigned_team_id' => 'nullable|uuid|exists:departments,id',
            'assigned_vehicle_id' => 'nullable|uuid|exists:vehicles,id',
            'start_date' => 'nullable|date',
            'completion_date' => 'nullable|date|after_or_equal:start_date',
            'operation_type' => 'required|in:loading,unloading,shifting,stacking,palletizing',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}