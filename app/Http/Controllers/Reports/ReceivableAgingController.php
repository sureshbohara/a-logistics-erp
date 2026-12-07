<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\ReceivableAgingService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReceivableAgingController extends Controller
{
    public function __construct(protected ReceivableAgingService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Reports/ReceivableAging/Index', [
            'filters' => $request->only(['as_of_date', 'customer_id']),
            'data' => $this->service->getReport($request->only(['as_of_date', 'customer_id'])),
            ...$this->service->getDropdownData(),
        ]);
    }
}