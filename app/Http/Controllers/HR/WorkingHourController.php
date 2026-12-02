<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\WorkingHourRequest;
use App\Models\HR\WorkingHour;
use App\Services\HR\WorkingHourService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WorkingHourController extends Controller
{
    public function __construct(protected WorkingHourService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/WorkingHours/Index', [
            'workingHours' => $this->service->getWeekSchedule($request->user()->tenant_id),
        ]);
    }

    public function update(WorkingHourRequest $request, WorkingHour $working_hour)
    {
        $this->service->update($working_hour, $request->validated());
        return back()->with('success', 'Working hours updated.');
    }
}