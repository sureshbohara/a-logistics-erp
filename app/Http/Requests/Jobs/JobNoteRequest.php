<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;

class JobNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'note_type' => 'required|string|max:50',
            'note' => 'required|string',
            'is_internal' => 'sometimes|boolean',
            'is_pinned' => 'sometimes|boolean',
        ];
    }
}
