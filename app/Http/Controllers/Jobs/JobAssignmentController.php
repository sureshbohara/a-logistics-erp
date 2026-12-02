<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobAssignmentRequest;
use App\Models\Jobs\{Job, JobAssignment};
use App\Services\Jobs\JobAssignmentService;
use Illuminate\Support\Facades\Auth;

class JobAssignmentController extends Controller
{
    public function __construct(protected JobAssignmentService $service) {}

    public function store(JobAssignmentRequest $request, Job $job){
        $data = $request->validated();
        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['assigned_by'] = Auth::id();
        $this->service->create($data);
        return back()->with('success','Assignment created successfully.');
    }

    public function update(JobAssignmentRequest $request, Job $job, JobAssignment $assignment) {
        abort_if($assignment->job_id !== $job->id, 403);
        $this->service->update($assignment, $request->validated());
        return back()->with(
            'success',
            'Assignment updated successfully.'
        );
    }

    public function destroy(Job $job, JobAssignment $assignment){
        abort_if($assignment->job_id !== $job->id, 403);
        $this->service->delete($assignment);
        return back()->with(
            'success',
            'Assignment deleted successfully.'
        );
    }
}
