<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RoleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('role')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'role_name' => 'required|string|max:255',
            'role_code' => [
                'required', 'string', 'max:100',
                Rule::unique('roles', 'role_code')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'description' => 'nullable|string',
            'is_system_role' => 'boolean',
            'is_active' => 'boolean',
            'permissions' => 'nullable|array',
            'permissions.*' => 'uuid|exists:permissions,id',
        ];
    }
}