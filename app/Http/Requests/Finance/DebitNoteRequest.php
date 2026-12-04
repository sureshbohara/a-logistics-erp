<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;


class DebitNoteRequest extends FormRequest
{
   
    public function authorize(): bool
    {
        return true;
    }

  
    public function rules(): array
    {
        $debitNoteId = $this->route('debit_note')?->id;
        $tenantId    = auth()->user()->tenant_id;

        return [
            'branch_id'          => 'nullable|uuid|exists:branches,id',
            'debit_note_number'  => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('debit_notes', 'debit_note_number')
                    ->ignore($debitNoteId)
                    ->where('tenant_id', $tenantId),
            ],
            'supplier_id'        => 'required|uuid|exists:suppliers,id',
            'bill_id'            => 'nullable|uuid|exists:bills,id',
            'debit_note_date'    => 'required|date',
            'currency_id'        => 'required|uuid|exists:currencies,id',
            'exchange_rate'      => 'nullable|numeric|min:0',
            'subtotal'           => 'nullable|numeric|min:0',
            'tax_amount'         => 'nullable|numeric|min:0',
            'total_amount'       => 'required|numeric|min:0',
            'status'             => 'required|in:draft,issued,applied,cancelled',
            'reason'             => 'nullable|string',
        ];
    }
}