<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\VehicleUtilizationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VehicleUtilizationController extends Controller
{
    public function __construct(protected VehicleUtilizationService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Reports/VehicleUtilization/Index', [
            'filters' => $request->only(['date_from', 'date_to']),
            'data' => $this->service->getReport($request->only(['date_from', 'date_to'])),
        ]);
    }
}