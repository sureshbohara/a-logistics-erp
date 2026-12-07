<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\JobProfitabilityService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JobProfitabilityController extends Controller
{
    public function __construct(protected JobProfitabilityService $service) {}

    public function index(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'customer_id', 'status']);
        
        $data = $this->service->getProfitability($filters);

        return Inertia::render('Reports/JobProfitability/Index', [
            'filters' => $filters,
            'summary' => $data['summary'],
            'jobs' => $data['jobs'],
            'monthlyTrend' => $data['monthly_trend'],
            ...$this->service->getDropdownData(),
        ]);
    }

    public function export(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'customer_id', 'status']);
        $data = $this->service->getProfitability($filters);
        $filename = 'job-profitability-' . now()->format('Y-m-d') . '.csv';
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($data) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Job #', 'Customer', 'Status', 'Revenue', 'Cost', 'Profit', 'Margin %']);

            foreach ($data['jobs'] as $job) {
                fputcsv($file, [
                    $job['job_number'],
                    $job['customer'],
                    $job['status'],
                    $job['revenue'],
                    $job['cost'],
                    $job['profit'],
                    $job['margin'],
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}