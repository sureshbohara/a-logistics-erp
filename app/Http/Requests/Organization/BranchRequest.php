<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BranchRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('branch')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_code' => [
                'required', 'string', 'max:50',
                Rule::unique('branches', 'branch_code')->ignore($id)->where('tenant_id', $tenantId),
            ],
            'branch_name' => 'required|string|max:255',
            'branch_type' => 'required|string|max:50',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'manager_id' => 'nullable|uuid|exists:employees,id',
            'is_head_office' => 'boolean',
            'status' => 'required|in:active,inactive',
        ];
    }
}