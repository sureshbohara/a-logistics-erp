<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;


class PaymentRequest extends FormRequest
{
  
    public function authorize(): bool
    {
        return true;
    }

   
    public function rules(): array
    {
        $paymentId = $this->route('payment')?->id;
        $tenantId  = auth()->user()->tenant_id;

        return [
            // Header fields
            'branch_id'           => 'nullable|uuid|exists:branches,id',
            'payment_number'      => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('payments', 'payment_number')
                    ->ignore($paymentId)
                    ->where('tenant_id', $tenantId),
            ],
            'payment_direction'   => 'required|in:inbound,outbound',
            'customer_id'         => 'nullable|uuid|exists:customers,id',
            'supplier_id'         => 'nullable|uuid|exists:suppliers,id',
            'payment_type'        => 'required|string|max:50',
            'payment_method'      => 'nullable|string|max:50',
            'reference_number'    => 'nullable|string|max:100',
            'amount'              => 'required|numeric|min:0',
            'currency_id'         => 'required|uuid|exists:currencies,id',
            'exchange_rate'       => 'nullable|numeric|min:0',
            'payment_date'        => 'required|date',
            'bank_name'           => 'nullable|string|max:255',
            'bank_account_number' => 'nullable|string|max:100',
            'cheque_number'       => 'nullable|string|max:50',
            'cheque_date'         => 'nullable|date',
            'status'              => 'required|in:draft,confirmed,reconciled,cancelled',
            'notes'               => 'nullable|string',

            // Allocations
            'allocations'               => 'nullable|array',
            'allocations.*.document_type' => 'required|string|in:invoice,bill',
            'allocations.*.document_id'   => 'required|uuid',
            'allocations.*.amount'        => 'required|numeric|min:0.01',
        ];
    }
}