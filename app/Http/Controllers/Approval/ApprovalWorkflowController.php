<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalWorkflowRequest;
use App\Models\Approval\ApprovalWorkflow;
use App\Services\Approval\ApprovalWorkflowService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApprovalWorkflowController extends Controller
{
    public function __construct(protected ApprovalWorkflowService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Approval/Workflows/Index', [
            'workflows' => $this->service->getAll($request->all()),
        ]);
    }

    public function create()
    {
        return Inertia::render('Approval/Workflows/Form', [
            'workflow' => null,
        ]);
    }

    public function store(ApprovalWorkflowRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('approval.workflows.index')->with('success', 'Workflow created.');
    }

    public function show(ApprovalWorkflow $workflow)
    {
        return Inertia::render('Approval/Workflows/Show', [
            'workflow' => $workflow->load('steps.role', 'steps.department'),
        ]);
    }

    public function edit(ApprovalWorkflow $workflow)
    {
        return Inertia::render('Approval/Workflows/Form', [
            'workflow' => $workflow,
        ]);
    }

    public function update(ApprovalWorkflowRequest $request, ApprovalWorkflow $workflow)
    {
        $this->service->update($workflow, $request->validated());
        return redirect()->route('approval.workflows.index')->with('success', 'Workflow updated.');
    }

    public function destroy(ApprovalWorkflow $workflow)
    {
        $this->service->delete($workflow);
        return back()->with('success', 'Workflow deleted.');
    }

    public function updateStatus(Request $request, ApprovalWorkflow $workflow)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($workflow, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}