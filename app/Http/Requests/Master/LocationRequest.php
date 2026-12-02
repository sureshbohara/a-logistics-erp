<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LocationRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('location')?->id;

        return [
            'country_id' => 'required|uuid|exists:countries,id',
            'location_code' => ['required', 'string', 'max:20',
                Rule::unique('locations', 'location_code')->ignore($id)],
            'location_name' => 'required|string|max:255',
            'location_type' => 'required|in:seaport,airport,dry_port,icd,border_point,city,warehouse',
            'city' => 'nullable|string|max:100',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'is_active' => 'boolean',
        ];
    }
}