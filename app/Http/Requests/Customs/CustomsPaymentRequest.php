<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class CustomsPaymentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'payment_reference' => 'nullable|string|max:100',
            'payment_type' => 'required|string|max:100',
            'amount' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'payment_date' => 'required|date',
            'payment_status' => 'required|in:pending,paid,failed,refunded',
            'payment_method' => 'nullable|string|max:50',
            'bank_name' => 'nullable|string|max:255',
            'transaction_id' => 'nullable|string|max:100',
            
            'receipt_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120', 
            
            'remarks' => 'nullable|string',
        ];
    }
}