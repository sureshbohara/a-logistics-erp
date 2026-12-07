<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\PayableAgingService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PayableAgingController extends Controller
{
    public function __construct(protected PayableAgingService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Reports/PayableAging/Index', [
            'filters' => $request->only(['as_of_date', 'supplier_id']),
            'data' => $this->service->getReport($request->only(['as_of_date', 'supplier_id'])),
            ...$this->service->getDropdownData(),
        ]);
    }
}