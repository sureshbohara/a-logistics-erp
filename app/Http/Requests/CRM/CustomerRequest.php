<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomerRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('customer')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'customer_code' => ['required', 'string', 'max:50',
                Rule::unique('customers', 'customer_code')->ignore($id)->where('tenant_id', $tenantId)],
            'customer_type' => 'required|in:individual,corporate',
            'company_name' => 'nullable|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:30',
            'alternate_phone' => 'nullable|string|max:30',
            'pan_number' => 'nullable|string|max:50',
            'vat_number' => 'nullable|string|max:50',
            'billing_address' => 'nullable|string',
            'shipping_address' => 'nullable|string',
            'country_id' => 'nullable|uuid|exists:countries,id',
            'credit_limit' => 'nullable|numeric|min:0',
            'payment_terms' => 'nullable|string|max:100',
            'payment_term_id' => 'nullable|uuid|exists:payment_terms,id',
            'currency_id' => 'nullable|uuid|exists:currencies,id',
            'assigned_sales_person_id' => 'nullable|uuid|exists:employees,id',
            'status' => 'required|in:active,inactive,blacklisted',
            'notes' => 'nullable|string',
        ];
    }
}