<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DriverRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('driver')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'employee_id' => 'nullable|uuid|exists:employees,id',
            'driver_code' => ['required', 'string', 'max:50',
                Rule::unique('drivers', 'driver_code')->ignore($id)->where('tenant_id', $tenantId)],
            'driver_name' => 'required|string|max:255',
            'phone' => 'required|string|max:30',
            'alternate_phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
            'license_number' => 'required|string|max:100',
            'license_category' => 'nullable|string|max:50',
            'license_issue_date' => 'nullable|date',
            'license_expiry' => 'required|date',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact' => 'nullable|string|max:30',
            'blood_group' => 'nullable|string|max:10',
            'salary' => 'nullable|numeric|min:0',
            'employment_type' => 'required|in:full_time,part_time,contract,trip_basis',
            'status' => 'required|in:active,inactive,suspended,terminated',
            'remarks' => 'nullable|string',
        ];
    }
}