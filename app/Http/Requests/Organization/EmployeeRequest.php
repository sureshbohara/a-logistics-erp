<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EmployeeRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('employee')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'department_id' => 'required|uuid|exists:departments,id',
            'designation_id' => 'nullable|uuid|exists:designations,id',
            'employee_code' => [
                'required', 'string', 'max:50',
                Rule::unique('employees', 'employee_code')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => [
                'required', 'email', 'max:255',
                Rule::unique('employees', 'email')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'phone' => 'required|string|max:30',
            'alternate_phone' => 'nullable|string|max:30',
            'gender' => 'nullable|in:male,female,other',
            'date_of_birth' => 'nullable|date|before:today',
            
       
            'profile_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            
            'manager_id' => 'nullable|uuid|exists:employees,id',
            'joining_date' => 'required|date',
            'employment_type' => 'required|string|max:50',
            'address' => 'nullable|string',
            'emergency_contact' => 'nullable|string|max:100',
            'status' => 'required|in:active,inactive,terminated',
        ];
    }
}