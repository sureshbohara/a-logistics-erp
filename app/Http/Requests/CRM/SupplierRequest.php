<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SupplierRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('supplier')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'supplier_code' => ['required', 'string', 'max:50',
                Rule::unique('suppliers', 'supplier_code')->ignore($id)->where('tenant_id', $tenantId)],
            'supplier_type' => 'required|string|max:50',
            'company_name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:30',
            'alternate_phone' => 'nullable|string|max:30',
            'pan_number' => 'nullable|string|max:50',
            'vat_number' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'country_id' => 'nullable|uuid|exists:countries,id',
            'currency_id' => 'nullable|uuid|exists:currencies,id',
            'payment_terms' => 'nullable|string|max:100',
            'payment_term_id' => 'nullable|uuid|exists:payment_terms,id',
            'bank_name' => 'nullable|string|max:255',
            'bank_account_name' => 'nullable|string|max:255',
            'bank_account_number_encrypted' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive,suspended',
            'notes' => 'nullable|string',
        ];
    }
}