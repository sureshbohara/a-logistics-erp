<?php

namespace App\Traits;

use App\Models\Approval\ApprovalRequest;
use App\Services\Approval\ApprovalService;
use Illuminate\Database\Eloquent\Relations\MorphMany;


trait HasApproval
{
   
    public function approvalRequests(): MorphMany
    {
        return $this->morphMany(
            ApprovalRequest::class,
            'document',
            'document_type',
            'document_id'
        );
    }

  
    public function requestApproval(
        ?string $remarks = null
    ): ApprovalRequest {
        return app(ApprovalService::class)->createRequest(
            $this->getMorphClass(),
            (string) $this->getKey(),
            $remarks
        );
    }

  
    public function latestApprovalRequest(): ?ApprovalRequest
    {
        return $this->approvalRequests()
            ->latest('submitted_at')
            ->first();
    }

   
    public function isApproved(): bool
    {
        return $this->latestApprovalRequest()?->status === 'approved';
    }

  
    public function isPendingApproval(): bool
    {
        return in_array(
            $this->latestApprovalRequest()?->status,
            ['pending', 'in_progress'],
            true
        );
    }
}