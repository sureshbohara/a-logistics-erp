<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobChecklistRequest;
use App\Models\Jobs\Job;
use App\Models\Jobs\JobChecklist;
use App\Services\Jobs\JobChecklistService;
use Illuminate\Support\Facades\Auth;

class JobChecklistController extends Controller
{
    public function __construct(
        protected JobChecklistService $service
    ) {}

    public function store(JobChecklistRequest $request, Job $job)
    {
        $data = $request->validated();


        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        $this->service->create($data);

        return back()->with(
            'success',
            'Checklist created successfully.'
        );
    }

    public function update(
        JobChecklistRequest $request,
        Job $job,
        JobChecklist $checklist
    ) {
        abort_if($checklist->job_id !== $job->id, 403);

        $data = $request->validated();

        $this->service->update($checklist, $data);

        return back()->with(
            'success',
            'Checklist updated successfully.'
        );
    }

    public function destroy(Job $job, JobChecklist $checklist)
    {
        abort_if($checklist->job_id !== $job->id, 403);

        $this->service->delete($checklist);

        return back()->with(
            'success',
            'Checklist deleted successfully.'
        );
    }
}
