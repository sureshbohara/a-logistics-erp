<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobCostRequest;
use App\Models\Jobs\{Job, JobCost};
use App\Services\Jobs\JobCostService;
use Illuminate\Support\Facades\Auth;

class JobCostController extends Controller
{
    public function __construct(
        protected JobCostService $service
    ) {}

    public function store(JobCostRequest $request, Job $job)
    {
        $data = $request->validated();

        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        $data['base_amount'] = round(
            (float) $data['amount'] * (float) $data['exchange_rate'],
            2
        );

        $this->service->create($data);

        return back()->with('success', 'Cost added successfully.');
    }

    public function update(
        JobCostRequest $request,
        Job $job,
        JobCost $cost
    ) {
        abort_if(
            $cost->job_id !== $job->id ||
            $cost->tenant_id !== Auth::user()->tenant_id,
            403,
            'Unauthorized action.'
        );

        $data = $request->validated();

        $data['base_amount'] = round(
            (float) $data['amount'] * (float) $data['exchange_rate'],
            2
        );

        $this->service->update($cost, $data);

        return back()->with('success', 'Cost updated successfully.');
    }

    public function destroy(Job $job, JobCost $cost)
    {
        abort_if(
            $cost->job_id !== $job->id ||
            $cost->tenant_id !== Auth::user()->tenant_id,
            403,
            'Unauthorized action.'
        );

        $this->service->delete($cost);

        return back()->with('success', 'Cost deleted successfully.');
    }
}
