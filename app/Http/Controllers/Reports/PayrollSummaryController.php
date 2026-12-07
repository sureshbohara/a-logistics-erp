<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\PayrollSummaryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PayrollSummaryController extends Controller
{
    public function __construct(protected PayrollSummaryService $service) {}

    public function index(Request $request)
    {
        $filters = $request->only(['month', 'year', 'branch_id', 'department_id']);
        return Inertia::render('Reports/PayrollSummary/Index', [
            'filters' => $filters,
            'data' => $this->service->getReport($filters),
            ...$this->service->getDropdownData(),
        ]);
    }
}