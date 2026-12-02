<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CurrencyRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('currency')?->id;

        return [
            'code' => ['required', 'string', 'max:3', Rule::unique('currencies', 'code')->ignore($id)],
            'name' => 'required|string|max:100',
            'symbol' => 'required|string|max:10',
            'decimal_places' => 'required|integer|min:0|max:6',
            'is_active' => 'boolean',
        ];
    }
}