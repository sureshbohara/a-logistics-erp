<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class HsCodeRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('hs_code')?->id;

        return [
            'country_id' => 'nullable|uuid|exists:countries,id',
            'hs_code' => ['required', 'string', 'max:20',
                Rule::unique('hs_codes', 'hs_code')->ignore($id)->where('country_id', $this->input('country_id'))],
            'description' => 'required|string',
            'unit' => 'nullable|string|max:30',
            'customs_duty_rate' => 'nullable|numeric|min:0',
            'excise_rate' => 'nullable|numeric|min:0',
            'vat_rate' => 'nullable|numeric|min:0',
            'other_rate' => 'nullable|numeric|min:0',
            'is_active' => 'boolean',
        ];
    }
}