<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;

class SettingRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'group' => 'required|string|max:100',
            'key' => 'required|string|max:150',
            'value' => 'nullable',
            'type' => 'required|in:string,int,bool,json',
            'is_public' => 'boolean',
        ];
    }
}