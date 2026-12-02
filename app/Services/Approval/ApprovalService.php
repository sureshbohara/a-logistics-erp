<?php

namespace App\Services\Approval;

use App\Models\Approval\{Approval, ApprovalRequest};
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class ApprovalService extends BaseService
{
    protected array $filterable = ['approval_request_id', 'decision', 'approver_id'];
    protected array $relations  = ['approvalRequest', 'approver', 'step'];

    protected function model(): string
    {
        return Approval::class;
    }

    public function decide(ApprovalRequest $request, string $decision, ?string $comments = null): Approval
    {
        return DB::transaction(function () use ($request, $decision, $comments) {
            $approval = parent::create([
                'approval_request_id' => $request->id,
                'step_id'             => $request->current_step_id,
                'approver_id'         => Auth::id(),
                'decision'            => $decision,
                'comments'            => $comments,
                'decided_at'          => now(),
            ]);

            if ($decision === 'approved') {
                $request->update(['status' => 'approved', 'completed_at' => now()]);
            } elseif ($decision === 'rejected') {
                $request->update(['status' => 'rejected', 'completed_at' => now()]);
            }

            return $approval;
        });
    }

    public function getPending()
    {
        return Approval::query()
            ->where('approver_id', Auth::id())
            ->where('decision', 'pending')
            ->with(['approvalRequest.workflow', 'approvalRequest.requestedBy'])
            ->paginate(20);
    }

    public function getHistory()
    {
        return Approval::query()
            ->where('approver_id', Auth::id())
            ->where('decision', '!=', 'pending')
            ->with(['approvalRequest.workflow', 'approvalRequest.requestedBy'])
            ->latest('decided_at')
            ->paginate(20);
    }
}