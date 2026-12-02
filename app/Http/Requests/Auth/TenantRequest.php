<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TenantRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('tenant')?->id;

        return [
            'name' => 'required|string|max:255',
            'code' => ['required', 'string', 'max:50', Rule::unique('tenants', 'code')->ignore($id)],
            'legal_name' => 'nullable|string|max:255',
            'registration_number' => 'nullable|string|max:100',
            'pan_number' => 'nullable|string|max:50',
            'vat_number' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
            'country' => 'nullable|string|max:100',
            'logo_url' => 'nullable|string|max:500',
            'timezone' => 'nullable|string|max:100',
            'base_currency_id' => 'nullable|uuid|exists:currencies,id',
            'status' => 'required|in:active,inactive,suspended',
        ];
    }
}