<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Http\Requests\Approval\ApprovalStepRequest;
use App\Models\Approval\ApprovalStep;
use App\Models\Approval\ApprovalWorkflow;
use App\Services\Approval\ApprovalStepService;
use Illuminate\Http\RedirectResponse;


class ApprovalStepController extends Controller
{
    
    public function __construct(
        protected ApprovalStepService $service
    ) {
    }

 
    public function store(
        ApprovalStepRequest $request,
        ApprovalWorkflow $workflow
    ): RedirectResponse {
        $data = $request->validated();

        $data['workflow_id'] = $workflow->id;
        $data['tenant_id'] = $workflow->tenant_id;

        $this->service->create($data);

        return back()->with(
            'success',
            'Approval step created successfully.'
        );
    }

  
    public function update(
        ApprovalStepRequest $request,
        ApprovalWorkflow $workflow,
        ApprovalStep $step
    ): RedirectResponse {
        $workflow->steps()
            ->whereKey($step->id)
            ->firstOrFail();

        $this->service->update(
            $step,
            $request->validated()
        );

        return back()->with(
            'success',
            'Approval step updated successfully.'
        );
    }


    public function destroy(
        ApprovalWorkflow $workflow,
        ApprovalStep $step
    ): RedirectResponse {
        $workflow->steps()
            ->whereKey($step->id)
            ->firstOrFail();

        $this->service->delete($step);

        return back()->with(
            'success',
            'Approval step deleted successfully.'
        );
    }
}