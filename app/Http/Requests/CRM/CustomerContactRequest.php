<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class CustomerContactRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'contact_name' => 'required|string|max:255',
            'designation'  => 'nullable|string|max:100',
            'email'        => 'nullable|email|max:255',
            'phone'        => 'required|string|max:30',
            'is_primary'   => 'boolean',
            'is_active'    => 'boolean',
        ];
    }
}