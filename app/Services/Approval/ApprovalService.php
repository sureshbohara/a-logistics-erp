<?php

namespace App\Services\Approval;

use App\Models\Approval\{Approval, ApprovalRequest, ApprovalWorkflow};
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\ValidationException;

class ApprovalService extends BaseService
{
    protected array $filterable = [
        'approval_request_id',
        'decision',
        'approver_id',
    ];

    protected array $relations = [
        'approvalRequest',
        'approver',
        'step',
    ];

    protected function model(): string
    {
        return Approval::class;
    }

   
    public function decide(ApprovalRequest $request, string $decision, ?string $comments = null): Approval
    {
        return DB::transaction(function () use ($request, $decision, $comments) {
            $request = ApprovalRequest::query()
                ->lockForUpdate()
                ->findOrFail($request->id);

            if (!in_array($request->status, ['pending', 'in_progress'])) {
                throw ValidationException::withMessages([
                    'decision' => 'This request has already been processed.',
                ]);
            }

            $user = Auth::user();
            $currentStep = $request->currentStep;
            $workflow = $request->workflow;

            if (!$currentStep || !$workflow) {
                throw ValidationException::withMessages([
                    'decision' => 'Invalid approval workflow configuration.',
                ]);
            }

            $isAssigned = false;

            if ($currentStep->specific_user_id && $currentStep->specific_user_id === $user->id) {
                $isAssigned = true;
            }

            if (!$currentStep->specific_user_id) {
                $roleMatches = !$currentStep->role_id || $currentStep->role_id === $user->role_id;
                $departmentMatches = !$currentStep->department_id || $currentStep->department_id === $user->department_id;
                $isAssigned = $roleMatches && $departmentMatches;
            }

            if (!$isAssigned) {
                throw ValidationException::withMessages([
                    'decision' => 'You are not authorized to approve this request.',
                ]);
            }

            $alreadyDecided = Approval::where('approval_request_id', $request->id)
                ->where('step_id', $currentStep->id)
                ->exists();

            if ($alreadyDecided) {
                throw ValidationException::withMessages([
                    'decision' => 'This step has already been processed.',
                ]);
            }

            if (in_array($decision, ['rejected', 'returned']) && empty(trim($comments ?? ''))) {
                throw ValidationException::withMessages([
                    'comments' => 'Comments are required when rejecting or returning.',
                ]);
            }

            $approval = parent::create([
                'approval_request_id' => $request->id,
                'step_id'             => $currentStep->id,
                'approver_id'         => $user->id,
                'decision'            => $decision,
                'comments'            => $comments,
                'decided_at'          => now(),
            ]);

            if ($decision === 'approved') {
                $this->processNextStep($request);
            } elseif ($decision === 'rejected') {
                $request->update([
                    'status' => 'rejected',
                    'completed_at' => now(),
                ]);
            } elseif ($decision === 'returned') {
                $request->update([
                    'status' => 'returned',
                    'completed_at' => now(),
                ]);
            }

            return $approval->load(['approver', 'step']);
        });
    }

 
    private function processNextStep(ApprovalRequest $request): void
    {
        $currentStep = $request->currentStep;
        $workflow = $request->workflow;

        $nextStep = $workflow->steps()
            ->where('step_order', '>', $currentStep->step_order)
            ->orderBy('step_order')
            ->first();

        if ($nextStep) {
            $request->update([
                'current_step_id' => $nextStep->id,
                'status' => 'in_progress',
            ]);
        } else {
            $request->update([
                'status' => 'approved',
                'completed_at' => now(),
            ]);
        }
    }

 
    public function createRequest(string $documentType, string $documentId, ?string $remarks = null): ApprovalRequest
    {
        return DB::transaction(function () use ($documentType, $documentId, $remarks) {
            $workflow = ApprovalWorkflow::active()
                ->where('document_type', $documentType)
                ->first();

            if (!$workflow) {
                throw ValidationException::withMessages([
                    'workflow' => 'No active approval workflow found for this document type.',
                ]);
            }

            $firstStep = $workflow->steps()->orderBy('step_order')->first();

            if (!$firstStep) {
                throw ValidationException::withMessages([
                    'workflow' => 'Workflow has no configured steps.',
                ]);
            }

            return ApprovalRequest::create([
                'tenant_id'       => Auth::user()->tenant_id,
                'workflow_id'     => $workflow->id,
                'document_type'   => $documentType,
                'document_id'     => $documentId,
                'requested_by'    => Auth::id(),
                'current_step_id' => $firstStep->id,
                'status'          => 'pending',
                'remarks'         => $remarks,
                'submitted_at'    => now(),
                'created_by'      => Auth::id(),
            ]);
        });
    }

    public function getPendingForUser(){
        $user = Auth::user();
       $isSuperAdmin = $user->hasRole('super_admin') || $user->hasRole('superadmin') || $user->hasRole('Super Admin');

        $query = ApprovalRequest::query()
            ->whereIn('status', ['pending', 'in_progress'])
            ->with(['workflow', 'requestedBy', 'currentStep']);
        if (!$isSuperAdmin) {
            $query->whereHas('currentStep', function ($q) use ($user) {
                $q->where(function ($subQ) use ($user) {
                    $subQ->where('specific_user_id', $user->id);

                    $subQ->orWhere(function ($assignment) use ($user) {
                        $assignment->whereNull('specific_user_id');

                        if ($user->role_id) {
                            $assignment->where(function ($q) use ($user) {
                                $q->whereNull('role_id')->orWhere('role_id', $user->role_id);
                            });
                        } else {
                            $assignment->whereNull('role_id');
                        }

                        if ($user->department_id) {
                            $assignment->where(function ($q) use ($user) {
                                $q->whereNull('department_id')->orWhere('department_id', $user->department_id);
                            });
                        } else {
                            $assignment->whereNull('department_id');
                        }
                    });
                });
            });
        }


        return $query->latest('submitted_at')->paginate(20);
    }

 
    public function getHistory()
    {
        return Approval::query()
            ->where('approver_id', Auth::id())
            ->whereIn('decision', ['approved', 'rejected', 'returned'])
            ->with(['approvalRequest.workflow', 'approvalRequest.requestedBy', 'step'])
            ->latest('decided_at')
            ->paginate(20);
    }
}