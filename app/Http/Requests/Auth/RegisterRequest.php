<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $tenantId = $this->input('tenant_id');

        return [
            'tenant_id' => 'required|uuid|exists:tenants,id',
            'employee_id' => 'nullable|uuid|exists:employees,id',
            'username' => 'required|string|max:100|unique:users,username,NULL,id,tenant_id,' . $tenantId,
            'email' => 'required|email|max:255|unique:users,email,NULL,id,tenant_id,' . $tenantId,
            'password' => 'required|string|min:8|confirmed',
            'is_active' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'username.unique' => 'Username already taken in this tenant.',
            'email.unique' => 'Email already registered in this tenant.',
            'password.confirmed' => 'Password confirmation does not match.',
        ];
    }
}