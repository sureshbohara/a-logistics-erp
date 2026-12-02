<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalRequestRequest;
use App\Models\Approval\ApprovalRequest;
use App\Services\Approval\ApprovalRequestService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApprovalRequestController extends Controller
{
    public function __construct(protected ApprovalRequestService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Approval/Requests/Index', [
            'requests' => $this->service->getAll($request->all()),
        ]);
    }

    public function show(ApprovalRequest $approvalRequest)
    {
        return Inertia::render('Approval/Requests/Show', [
            'request' => $approvalRequest->load(['workflow', 'requestedBy', 'approvals.approver', 'approvals.step']),
        ]);
    }

    public function destroy(ApprovalRequest $approvalRequest)
    {
        $this->service->delete($approvalRequest);
        return back()->with('success', 'Request deleted.');
    }

    public function cancel(ApprovalRequest $approvalRequest)
    {
        $this->service->cancel($approvalRequest);
        return back()->with('success', 'Request cancelled.');
    }
}