<?php

namespace App\Http\Requests\Approval;

use Illuminate\Foundation\Http\FormRequest;

class ApprovalRequestRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'workflow_id' => 'required|uuid|exists:approval_workflows,id',
            'document_type' => 'required|string|max:100',
            'document_id' => 'required|uuid',
            'requested_by' => 'required|uuid|exists:users,id',
            'status' => 'nullable|in:pending,in_progress,approved,rejected,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}