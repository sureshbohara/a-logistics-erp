<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobChecklistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'checklist_name' => 'required|string|max:255',
            'department_id' => 'required|uuid|exists:departments,id',
            'is_required' => 'sometimes|boolean',
            'status' => 'required|in:pending,in_progress,completed,skipped',
            'remarks' => 'nullable|string',
        ];
    }
}
