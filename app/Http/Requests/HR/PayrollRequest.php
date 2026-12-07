<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Class PayrollRequest
 *
 * Validation for payroll run creation.
 *
 * @package App\Http\Requests\HR
 */
class PayrollRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id'    => 'nullable|uuid|exists:branches,id',
            'month'        => 'required|integer|min:1|max:12',
            'year'         => 'required|integer|min:2000|max:2100',
            'payment_date' => 'required|date',
            'remarks'      => 'nullable|string',
        ];
    }
}