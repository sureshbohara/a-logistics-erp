<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class EmployeeReimbursementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'employee_id'        => 'required|uuid|exists:employees,id',
            'reimbursement_type' => 'required|string',
            'amount'             => 'required|numeric|min:0',
            'currency_id'        => 'required|uuid|exists:currencies,id',
            'exchange_rate'      => 'nullable|numeric|min:0',
            'expense_date'       => 'required|date',
            'description'        => 'nullable|string',
            'receipt_file'       => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120', 
        ];
    }
}