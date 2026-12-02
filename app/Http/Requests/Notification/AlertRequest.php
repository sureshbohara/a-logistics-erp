<?php

namespace App\Http\Requests\Notification;

use Illuminate\Foundation\Http\FormRequest;

class AlertRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'user_id'     => 'nullable|uuid|exists:users,id',
            'alert_type'  => 'required|string|max:100',
            'title'       => 'required|string|max:255',
            'message'     => 'nullable|string',
            'severity'    => 'required|in:info,warning,danger,success',
            'action_url'  => 'nullable|string|max:500',
            'source_type' => 'nullable|string|max:100',
            'source_id'   => 'nullable|uuid',
            'expires_at'  => 'nullable|date',
        ];
    }
}