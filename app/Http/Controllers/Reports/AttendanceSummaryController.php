<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\AttendanceSummaryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceSummaryController extends Controller
{
    public function __construct(protected AttendanceSummaryService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Reports/AttendanceSummary/Index', [
            'filters' => $request->only(['date_from', 'date_to', 'branch_id', 'department_id']),
            'data' => $this->service->getReport($request->only(['date_from', 'date_to', 'branch_id', 'department_id'])),
            ...$this->service->getDropdownData(),
        ]);
    }
}