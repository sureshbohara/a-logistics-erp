<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        $id = $this->route('user')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'employee_id' => 'nullable|uuid|exists:employees,id',
            'username' => [
                'required', 'string', 'max:100',
                Rule::unique('users', 'username')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'email' => [
                'required', 'email', 'max:255',
                Rule::unique('users', 'email')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'password' => $id ? 'sometimes|nullable|string|min:8|confirmed' : 'required|string|min:8|confirmed',
            
            'roles' => 'required|array|min:1',
            'roles.*' => 'uuid|exists:roles,id',

            'is_email_verified' => 'boolean',
            'is_active' => 'boolean',
            'is_locked' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'roles.required' => 'At least one role must be assigned.',
            'roles.array' => 'Invalid role format.',
            'roles.*.exists' => 'One or more selected roles are invalid.',
        ];
    }
}