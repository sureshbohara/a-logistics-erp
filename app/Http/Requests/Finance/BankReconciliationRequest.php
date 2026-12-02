<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;

class BankReconciliationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'bank_account_id' => 'required|uuid|exists:bank_accounts,id',
            'statement_date' => 'required|date',
            'statement_opening_balance' => 'required|numeric',
            'statement_closing_balance' => 'required|numeric',
            'book_closing_balance' => 'required|numeric',
            'difference' => 'nullable|numeric',
            'status' => 'required|in:draft,completed,reopened',
            'notes' => 'nullable|string',
        ];
    }
}