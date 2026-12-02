<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;

class WorkingHourRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'start_time'     => 'nullable|date_format:H:i',
            'end_time'       => 'nullable|date_format:H:i|after:start_time',
            'is_working_day' => 'required|boolean',
            'is_half_day'    => 'required|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'end_time.after' => 'End time must be after start time.',
        ];
    }

    protected function prepareForValidation(): void
    {

        if (!$this->boolean('is_working_day')) {
            $this->merge([
                'start_time'  => null,
                'end_time'    => null,
                'is_half_day' => false,
            ]);
        }


        if ($this->boolean('is_working_day')
            && (!$this->filled('start_time') || !$this->filled('end_time'))) {
            abort(422, 'Start and end time are required for working days.');
        }
    }
}