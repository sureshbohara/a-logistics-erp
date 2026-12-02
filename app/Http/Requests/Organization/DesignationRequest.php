<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DesignationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('designation')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'department_id' => 'nullable|uuid|exists:departments,id',
            'designation_code' => [
                'required', 'string', 'max:50',
                Rule::unique('designations', 'designation_code')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'designation_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ];
    }
}