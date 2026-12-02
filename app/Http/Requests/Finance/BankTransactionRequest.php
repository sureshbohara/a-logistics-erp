<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;

class BankTransactionRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'bank_account_id' => 'required|uuid|exists:bank_accounts,id',
            'transaction_number' => 'required|string|max:50',
            'transaction_date' => 'required|date',
            'transaction_type' => 'required|in:deposit,withdrawal,transfer_in,transfer_out,interest,charge,adjustment',
            'amount' => 'required|numeric|min:0',
            'reference_type' => 'nullable|string|max:100',
            'reference_id' => 'nullable|uuid',
            'payment_method' => 'nullable|string|max:50',
            'cheque_number' => 'nullable|string|max:50',
            'cheque_date' => 'nullable|date',
            'narration' => 'nullable|string',
            'reconciliation_status' => 'required|in:pending,reconciled,disputed',
        ];
    }
}