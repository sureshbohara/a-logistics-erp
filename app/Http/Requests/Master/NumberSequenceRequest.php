<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NumberSequenceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
 
        $id = $this->route('numberSequence')?->id ?? $this->route('number_sequence')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'sequence_type' => [
                'required', 'string', 'max:50',

                Rule::unique('number_sequences', 'sequence_type')
                    ->ignore($id)
                    ->where('tenant_id', $tenantId),
            ],
            'prefix'       => 'nullable|string|max:20',
            'suffix'       => 'nullable|string|max:20',
            'next_number'  => 'required|integer|min:0',
            'padding'      => 'required|integer|min:1|max:10',
            'reset_period' => 'required|in:never,daily,monthly,yearly',
        ];
    }

    public function messages(): array
    {
        return [
            'sequence_type.unique' => 'This sequence type already exists.',
            'padding.min' => 'Padding must be at least 1.',
            'padding.max' => 'Padding cannot exceed 10.',
        ];
    }
}