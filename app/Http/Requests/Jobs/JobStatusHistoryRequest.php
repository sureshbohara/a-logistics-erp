<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobStatusHistoryRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'job_id' => 'required|uuid|exists:jobs,id',
            'previous_status' => 'nullable|string|max:50',
            'new_status' => 'required|string|max:50',
            'remarks' => 'nullable|string',
        ];
    }
}