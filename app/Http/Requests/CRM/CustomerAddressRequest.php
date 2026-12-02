<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class CustomerAddressRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'address_type'  => 'required|in:billing,shipping,pickup,delivery',
            'address_line1' => 'required|string|max:255',
            'address_line2' => 'nullable|string|max:255',
            'city'          => 'required|string|max:100',
            'province'      => 'nullable|string|max:100',
            'country_id'    => 'required|uuid|exists:countries,id',
            'postal_code'   => 'nullable|string|max:20',
            'is_default'    => 'boolean',
        ];
    }
}