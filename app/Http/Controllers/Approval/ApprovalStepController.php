<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalStepRequest;
use App\Models\Approval\{ApprovalWorkflow, ApprovalStep};
use App\Services\Approval\ApprovalStepService;
use Inertia\Inertia;

class ApprovalStepController extends Controller
{
    public function __construct(protected ApprovalStepService $service) {}

    public function index(ApprovalWorkflow $workflow)
    {
        return Inertia::render('Approval/Workflows/Steps/Index', [
            'workflow' => $workflow,
            'steps'    => $this->service->getAll(['workflow_id' => $workflow->id]),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ApprovalStepRequest $request, ApprovalWorkflow $workflow)
    {
        $data = $request->validated();
        $data['workflow_id'] = $workflow->id;
        $this->service->create($data);
        return back()->with('success', 'Step created.');
    }

    public function update(ApprovalStepRequest $request, ApprovalWorkflow $workflow, ApprovalStep $step)
    {
        $this->service->update($step, $request->validated());
        return back()->with('success', 'Step updated.');
    }

    public function destroy(ApprovalWorkflow $workflow, ApprovalStep $step)
    {
        $this->service->delete($step);
        return back()->with('success', 'Step deleted.');
    }
}