<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\RevenueCostService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RevenueCostController extends Controller
{

    public function __construct(protected RevenueCostService $service) {}

    public function index(Request $request) {
        return Inertia::render('Reports/RevenueCost/Index', [
            'filters' => $request->only(['date_from', 'date_to']),
            'data' => $this->service->getReport($request->only(['date_from', 'date_to'])),
        ]);
    }
    
}