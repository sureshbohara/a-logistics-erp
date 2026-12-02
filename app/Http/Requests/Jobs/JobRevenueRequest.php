<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobRevenueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'revenue_type' => 'required|string|max:100',

            'source_record_id' => 'nullable|uuid',

            'source_record_type' => 'nullable|string|max:100',

            'description' => 'required|string',

            'amount' => 'required|numeric|min:0',

            'currency_id' => 'required|uuid|exists:currencies,id',

            'exchange_rate' => 'nullable|numeric|min:0',

            'transaction_date' => 'required|date',

            'status' => 'required|in:pending,approved,posted,cancelled',
        ];
    }
}