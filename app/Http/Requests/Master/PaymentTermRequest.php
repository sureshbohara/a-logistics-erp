<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PaymentTermRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('payment_term')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'term_name' => 'required|string|max:255',
            'term_code' => ['required', 'string', 'max:50',
                Rule::unique('payment_terms', 'term_code')->ignore($id)->where('tenant_id', $tenantId)],
            'due_days' => 'required|integer|min:0',
            'discount_percentage' => 'nullable|numeric|min:0|max:100',
            'discount_days' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ];
    }
}