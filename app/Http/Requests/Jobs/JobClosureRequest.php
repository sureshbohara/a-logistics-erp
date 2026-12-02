<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobClosureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'closure_date' => 'required|date',
            'finance_verified' => 'sometimes|boolean',
            'operations_verified' => 'sometimes|boolean',
            'total_revenue' => 'nullable|numeric|min:0',
            'total_cost' => 'nullable|numeric|min:0',
            'profit' => 'nullable|numeric',
            'outstanding_amount' => 'nullable|numeric|min:0',
            'closure_remarks' => 'nullable|string',
        ];
    }
}
