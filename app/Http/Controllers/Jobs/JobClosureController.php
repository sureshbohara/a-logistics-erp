<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobClosureRequest;
use App\Models\Jobs\Job;
use App\Services\Jobs\JobClosureService;
use Illuminate\Support\Facades\Auth;

class JobClosureController extends Controller
{
    public function __construct(
        protected JobClosureService $service
    ) {}

    public function store(JobClosureRequest $request, Job $job)
    {
        if ($job->closure) {
            return back()->withErrors([
                'closure' => 'Job closure already exists.',
            ]);
        }

        $data = $request->validated();

        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['closed_by'] = Auth::id();

        $this->service->create($data);

        return back()->with(
            'success',
            'Job closure created successfully.'
        );
    }

    public function update(
        JobClosureRequest $request,
        Job $job
    ) {
        $closure = $job->closure;

        abort_if(!$closure, 404, 'Job closure not found.');

        $this->service->update(
            $closure,
            $request->validated()
        );

        return back()->with(
            'success',
            'Job closure updated successfully.'
        );
    }

    public function verifyFinance(Job $job)
    {
        abort_if(!$job->closure, 404);

        $this->service->verifyFinance($job->closure);

        return back()->with(
            'success',
            'Finance verified successfully.'
        );
    }

    public function verifyOperations(Job $job)
    {
        abort_if(!$job->closure, 404);

        $this->service->verifyOperations($job->closure);

        return back()->with(
            'success',
            'Operations verified successfully.'
        );
    }
}
