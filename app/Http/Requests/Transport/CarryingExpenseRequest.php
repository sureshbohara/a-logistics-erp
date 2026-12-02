<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class CarryingExpenseRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'expense_type' => 'required|string|max:100',
            'description' => 'nullable|string',
            'quantity' => 'nullable|numeric|min:0',
            'unit' => 'nullable|string|max:30',
            'unit_cost' => 'nullable|numeric|min:0',
            'amount' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'expense_date' => 'required|date',
            
            'receipt_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120', 
        ];
    }
}