<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Class EmployeeLoanRequest
 *
 * @package App\Http\Requests\HR
 */
class EmployeeLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'employee_id'        => 'required|uuid|exists:employees,id',
            'loan_type'          => 'required|in:loan,advance',
            'principal_amount'   => 'required|numeric|min:1',
            'interest_rate'      => 'nullable|numeric|min:0',
            'installment_count'  => 'required|integer|min:1|max:60',
            'start_date'         => 'required|date',
            'end_date'           => 'nullable|date|after:start_date',
            'reason'             => 'nullable|string',
        ];
    }
}