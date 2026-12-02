<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobServiceRequest;
use App\Models\Jobs\{Job, JobService};
use App\Services\Jobs\JobServiceService;
use Illuminate\Support\Facades\Auth;

class JobServiceController extends Controller
{
    public function __construct(
        protected JobServiceService $service
    ) {}

    public function store(JobServiceRequest $request, Job $job)
    {
        $data = $request->validated();

        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        $this->service->create($data);

        return back()->with('success', 'Service created successfully.');
    }

    public function update(
        JobServiceRequest $request,
        Job $job,
        JobService $service
    ) {
        abort_if($service->job_id !== $job->id, 403);

        $data = $request->validated();

        $this->service->update($service, $data);

        return back()->with('success', 'Service updated successfully.');
    }

    public function destroy(Job $job, JobService $service)
    {
        abort_if($service->job_id !== $job->id, 403);

        $this->service->delete($service);

        return back()->with('success', 'Service deleted successfully.');
    }
}