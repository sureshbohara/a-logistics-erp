<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DepartmentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('department')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'department_code' => [
                'required', 'string', 'max:50',
                Rule::unique('departments', 'department_code')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'department_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'manager_id' => 'nullable|uuid|exists:employees,id',
            'is_active' => 'boolean',
        ];
    }
}