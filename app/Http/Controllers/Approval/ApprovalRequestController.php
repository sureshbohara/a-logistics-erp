<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalRequestRequest;
use App\Models\Approval\ApprovalRequest;
use App\Services\Approval\ApprovalRequestService;
use App\Services\Approval\ApprovalService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;


class ApprovalRequestController extends Controller
{
    
    public function __construct(
        protected ApprovalRequestService $service,
        protected ApprovalService $approvalService
    ) {
    }

 
    public function index(Request $request): Response
    {
        return Inertia::render('Approval/Requests/Index', [
            'requests' => $this->service->getAll(
                $request->all()
            ),
        ]);
    }


    public function show($id){
        $approvalRequest = ApprovalRequest::with([
            'workflow',
            'requestedBy',
            'currentStep',
            'approvals.approver',
            'approvals.step',
        ])->findOrFail($id);

        return Inertia::render('Approval/Requests/Show', [
            'request' => $approvalRequest,
        ]);
    }


    public function store(
        ApprovalRequestRequest $request
    ): RedirectResponse {
        $data = $request->validated();

        $approvalRequest = $this->approvalService->createRequest(
            $data['document_type'],
            $data['document_id'],
            $data['remarks'] ?? null
        );

        return redirect()
            ->route('approval.requests.show', $approvalRequest->id)
            ->with(
                'success',
                'Approval request submitted successfully.'
            );
    }

  
    public function cancel(
        ApprovalRequest $approvalRequest
    ): RedirectResponse {
        $this->service->cancel($approvalRequest);

        return back()->with(
            'success',
            'Approval request cancelled successfully.'
        );
    }
}