<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class LeadRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'name' => 'required|string|max:255',
            'company_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:30',
            'source' => 'nullable|string|max:100',
            'status' => 'required|in:new,contacted,qualified,proposal,negotiation,won,lost',
            'estimated_value' => 'nullable|numeric|min:0',
            'currency_id' => 'nullable|uuid|exists:currencies,id',
            'assigned_to' => 'nullable|uuid|exists:employees,id',
            'notes' => 'nullable|string',
        ];
    }
}