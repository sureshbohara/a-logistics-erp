<?php

namespace App\Services\Approval;

use App\Models\Approval\ApprovalRequest;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;


class ApprovalRequestService extends BaseService
{
 
    protected array $filterable = [
        'status',
        'workflow_id',
        'document_type',
    ];


    protected array $relations = [
        'workflow',
        'requestedBy',
        'currentStep',
        'approvals.approver',
    ];

    protected function model(): string
    {
        return ApprovalRequest::class;
    }


    public function cancel(
        ApprovalRequest $approvalRequest
    ): ApprovalRequest {
        if ($approvalRequest->requested_by !== Auth::id()) {
            throw ValidationException::withMessages([
                'request' => 'You cannot cancel another user request.',
            ]);
        }

        if (! in_array(
            $approvalRequest->status,
            ['pending', 'in_progress'],
            true
        )) {
            throw ValidationException::withMessages([
                'request' => 'Only active requests can be cancelled.',
            ]);
        }

        $approvalRequest->update([
            'status' => 'cancelled',
            'completed_at' => now(),
        ]);

        return $approvalRequest->refresh();
    }
}