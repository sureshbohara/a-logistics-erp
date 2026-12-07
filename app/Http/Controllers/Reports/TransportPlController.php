<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\TransportPlService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransportPlController extends Controller {

    public function __construct(protected TransportPlService $service) {}

    public function index(Request $request) {
        return Inertia::render('Reports/TransportPl/Index', [
            'filters' => $request->only(['date_from', 'date_to']),
            'data' => $this->service->getReport($request->only(['date_from', 'date_to'])),
        ]);
    }
    
}