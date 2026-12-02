<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BankRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('bank')?->id;

        return [
            'country_id' => 'nullable|uuid|exists:countries,id',
            'bank_name' => 'required|string|max:255',
            'bank_code' => ['nullable', 'string', 'max:20', Rule::unique('banks', 'bank_code')->ignore($id)],
            'swift_code' => 'nullable|string|max:20',
            'branch_name' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'phone' => 'nullable|string|max:30',
            'email' => 'nullable|email|max:255',
            'website' => 'nullable|url|max:255',
            'is_active' => 'boolean',
        ];
    }
}