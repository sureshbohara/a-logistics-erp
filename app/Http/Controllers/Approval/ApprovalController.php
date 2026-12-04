<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalActionRequest;
use App\Models\Approval\ApprovalRequest;
use App\Services\Approval\ApprovalService;
use Inertia\Inertia;

class ApprovalController extends Controller
{
   
    public function __construct(protected ApprovalService $service)
    {
    }

 
    public function pending(){
        return Inertia::render('Approval/Pending', [
            'approvals' => $this->service->getPendingForUser(),
        ]);
    }

  
    public function history(){
        return Inertia::render('Approval/History', [
            'approvals' => $this->service->getHistory(),
        ]);
    }

    public function decide(ApprovalActionRequest $request, ApprovalRequest $approvalRequest){
        $data = $request->validated();
        $this->service->decide(
            $approvalRequest,
            $data['decision'],
            $data['comments'] ?? null
        );
        return back()->with('success', 'Decision recorded successfully.');
    }
    
}