<?php

namespace App\Traits;

use App\Models\Approval\{ApprovalRequest, ApprovalWorkflow};
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Facades\Auth;

trait HasApproval
{
    public function requestApproval(?string $workflowId = null): ApprovalRequest
    {
        $workflowId = $workflowId ?? $this->resolveApprovalWorkflowId();
        $request = ApprovalRequest::create([
            'tenant_id'     => $this->tenant_id ?? Auth::user()?->tenant_id,
            'workflow_id'   => $workflowId,
            'document_type' => $this->getMorphClass(),
            'document_id'   => $this->getKey(),
            'requested_by'  => Auth::id(),
            'status'        => 'pending',
            'submitted_at'  => now(),
        ]);

        $first = ApprovalWorkflow::find($workflowId)?->steps()->orderBy('step_order')->first();
        if ($first) {
            $request->update(['current_step_id' => $first->id]);
        }
        return $request;
    }

    protected function resolveApprovalWorkflowId(): ?string
    {
        $map = config('approvals.workflows', []);
        $key = method_exists($this, 'getApprovalDocumentType')
            ? $this->getApprovalDocumentType()
            : class_basename($this);
        return $map[$key] ?? null;
    }

    public function approvalRequests(): MorphMany
    {
        return $this->morphMany(ApprovalRequest::class, 'document');
    }

    public function latestApprovalRequest()
    {
        return $this->approvalRequests()->latest()->first();
    }

    public function isApproved(): bool
    {
        return $this->latestApprovalRequest()?->status === 'approved';
    }

    public function isPendingApproval(): bool
    {
        return in_array($this->latestApprovalRequest()?->status, ['pending', 'in_progress'], true);
    }
}