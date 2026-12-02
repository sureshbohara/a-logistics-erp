<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'charge_code_id' => 'nullable|uuid|exists:charge_codes,id',
            'service_name' => 'required|string|max:255',
            'service_code' => 'required|string|max:50',
            'department_id' => 'required|uuid|exists:departments,id',
            'estimated_cost' => 'nullable|numeric|min:0',
            'actual_cost' => 'nullable|numeric|min:0',
            'selling_price' => 'nullable|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'status' => 'required|in:pending,in_progress,completed,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}