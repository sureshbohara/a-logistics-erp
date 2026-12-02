<?php

namespace App\Services\Approval;

use App\Models\Approval\ApprovalRequest;
use App\Services\BaseService;

class ApprovalRequestService extends BaseService
{
    protected array $filterable = ['status', 'workflow_id', 'document_type'];
    protected array $relations  = ['workflow', 'requestedBy', 'currentStep', 'approvals.approver'];

    protected function model(): string
    {
        return ApprovalRequest::class;
    }

    public function cancel(ApprovalRequest $request): ApprovalRequest
    {
        $request->update(['status' => 'cancelled']);
        return $request->refresh();
    }
}