<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CountryRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('country')?->id;

        return [
            'country_code' => [
                'required', 'string', 'max:3',
                Rule::unique('countries', 'country_code')->ignore($id),
            ],
            'country_name' => 'required|string|max:100',
            'phone_code'   => 'nullable|string|max:10',
            'is_active'    => 'required|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'country_code.unique' => 'यो Country Code पहिले नै प्रयोग भइसकेको छ।',
            'country_code.max'    => 'Country Code 3 अक्षरभन्दा बढी हुन सक्दैन (जस्तै: NP, IN, US)।',
        ];
    }
}