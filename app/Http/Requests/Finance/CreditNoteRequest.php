<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreditNoteRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('credit_note')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'credit_note_number' => ['nullable', 'string', 'max:50',
                Rule::unique('credit_notes', 'credit_note_number')->ignore($id)->where('tenant_id', $tenantId)],
            'customer_id' => 'required|uuid|exists:customers,id',
            'invoice_id' => 'nullable|uuid|exists:invoices,id',
            'credit_note_date' => 'required|date',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'subtotal' => 'nullable|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'status' => 'required|in:draft,issued,applied,cancelled',
            'reason' => 'nullable|string',
        ];
    }
}