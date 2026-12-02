<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobRevenueRequest;
use App\Models\Jobs\{Job, JobRevenue};
use App\Services\Jobs\JobRevenueService;
use Illuminate\Support\Facades\Auth;

class JobRevenueController extends Controller
{
    public function __construct(
        protected JobRevenueService $service
    ) {}

    public function store(JobRevenueRequest $request, Job $job)
    {
        $data = $request->validated();

        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        $data['exchange_rate'] = $data['exchange_rate'] ?? 1;

        $data['base_amount'] =
            $data['amount'] * $data['exchange_rate'];

        $this->service->create($data);

        return back()->with(
            'success',
            'Revenue added successfully.'
        );
    }

    public function update(
        JobRevenueRequest $request,
        Job $job,
        JobRevenue $revenue
    ) {
        abort_if(
            $revenue->job_id !== $job->id,
            403,
            'Unauthorized action.'
        );

        $data = $request->validated();

        $data['exchange_rate'] = $data['exchange_rate'] ?? 1;

        $data['base_amount'] =
            $data['amount'] * $data['exchange_rate'];

        $this->service->update($revenue, $data);

        return back()->with(
            'success',
            'Revenue updated successfully.'
        );
    }

    public function destroy(Job $job, JobRevenue $revenue)
    {
        abort_if(
            $revenue->job_id !== $job->id,
            403,
            'Unauthorized action.'
        );

        $this->service->delete($revenue);

        return back()->with(
            'success',
            'Revenue deleted successfully.'
        );
    }
}