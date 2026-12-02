<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class UserRoleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'user_id' => 'required|uuid|exists:users,id',
            'role_id' => 'required|uuid|exists:roles,id',
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'department_id' => 'nullable|uuid|exists:departments,id',
        ];
    }
}