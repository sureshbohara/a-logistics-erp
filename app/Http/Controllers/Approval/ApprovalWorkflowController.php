<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalWorkflowRequest;
use App\Models\Approval\ApprovalWorkflow;
use App\Services\Approval\ApprovalStepService;
use App\Services\Approval\ApprovalWorkflowService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;


class ApprovalWorkflowController extends Controller
{
   
    public function __construct(
        protected ApprovalWorkflowService $workflowService,
        protected ApprovalStepService $stepService
    ) {
    }

  
    public function index(Request $request): Response
    {
        return Inertia::render('Approval/Workflows/Index', [
            'workflows' => $this->workflowService->getAll(
                $request->all()
            ),
        ]);
    }

   
    public function show(
        ApprovalWorkflow $workflow
    ): Response {
        $workflow->load([
            'steps.role',
            'steps.department',
        ]);

        return Inertia::render('Approval/Workflows/Show', [
            'workflow' => $workflow,
            ...$this->stepService->getDropdownData(),
        ]);
    }

  
    public function store(
        ApprovalWorkflowRequest $request
    ): RedirectResponse {
        $this->workflowService->create(
            $request->validated()
        );

        return back()->with(
            'success',
            'Workflow created successfully.'
        );
    }

 
    public function update(
        ApprovalWorkflowRequest $request,
        ApprovalWorkflow $workflow
    ): RedirectResponse {
        $this->workflowService->update(
            $workflow,
            $request->validated()
        );

        return back()->with(
            'success',
            'Workflow updated successfully.'
        );
    }

    public function destroy(
        ApprovalWorkflow $workflow
    ): RedirectResponse {
        $this->workflowService->delete($workflow);

        return back()->with(
            'success',
            'Workflow deleted successfully.'
        );
    }

  
    public function updateStatus(
        Request $request,
        ApprovalWorkflow $workflow
    ): RedirectResponse {
        $validated = $request->validate([
            'is_active' => [
                'required',
                'boolean',
            ],
        ]);

        $this->workflowService->update(
            $workflow,
            [
                'is_active' => $validated['is_active'],
            ]
        );

        return back()->with(
            'success',
            'Workflow status updated successfully.'
        );
    }
}