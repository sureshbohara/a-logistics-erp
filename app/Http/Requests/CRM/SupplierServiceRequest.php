<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class SupplierServiceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'service_type' => 'required|string|max:100',
            'description'  => 'nullable|string',
            'country_id'   => 'nullable|uuid|exists:countries,id',
            'is_active'    => 'boolean',
        ];
    }
}