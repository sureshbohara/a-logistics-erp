<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JobCostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'cost_category' => [
                'required',
                Rule::in([
                    'freight',
                    'customs_duty',
                    'handling',
                    'transportation',
                    'warehousing',
                    'documentation',
                    'insurance',
                    'port_charges',
                    'clearance',
                    'other',
                ]),
            ],

            'source_module' => [
                'required',
                Rule::in([
                    'procurement',
                    'transport',
                    'customs',
                    'warehouse',
                    'operations',
                    'finance',
                    'manual',
                ]),
            ],

            'source_record_id' => 'nullable|uuid',
            'source_record_type' => 'nullable|string|max:100',

            'description' => 'required|string',

            'amount' => 'required|numeric|min:0',

            'currency_id' => 'required|uuid|exists:currencies,id',

            'exchange_rate' => 'required|numeric|gt:0',

            'transaction_date' => 'required|date',

            'status' => 'required|in:pending,approved,posted,cancelled',
        ];
    }
}
