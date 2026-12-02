<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class TransportationExpenseRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'trip_id' => 'nullable|uuid|exists:trips,id',
            'expense_type' => 'required|string|max:100',
            'description' => 'nullable|string',
            'amount' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'expense_date' => 'required|date',
            'receipt_number' => 'nullable|string|max:100',
            'receipt_file_key' => 'nullable|string',
            'status' => 'required|in:pending,approved,rejected,posted',
        ];
    }
}