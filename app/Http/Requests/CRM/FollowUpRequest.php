<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class FollowUpRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'lead_id' => 'nullable|uuid|exists:leads,id',
            'customer_id' => 'nullable|uuid|exists:customers,id',
            'employee_id' => 'required|uuid|exists:employees,id',
            'follow_up_type' => 'required|in:call,email,meeting,visit',
            'notes' => 'required|string',
            'outcome' => 'nullable|string|max:255',
            'scheduled_at' => 'nullable|date',
            'completed_at' => 'nullable|date',
            'next_follow_up' => 'nullable|date',
            'status' => 'required|in:pending,completed,cancelled,rescheduled',
        ];
    }
}