<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\BalanceSheetService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BalanceSheetController extends Controller
{
    public function __construct(protected BalanceSheetService $service)
    {
    }

    public function index(Request $request){
        $filters = $request->only(['as_of_date']);
        
        return Inertia::render('Reports/BalanceSheet/Index', [
            'filters' => $filters,
            'data' => $this->service->getReport($filters),
        ]);
    }

    public function export(Request $request){
        $filters = $request->only(['as_of_date']);
        $reportData = $this->service->getReport($filters);
        $filename = 'balance-sheet-' . now()->format('Y-m-d') . '.csv';
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($reportData) {
            $file = fopen('php://output', 'w');
            
            fputcsv($file, ['Balance Sheet']);
            fputcsv($file, ['As of Date:', $reportData['as_of_date']]);
            fputcsv($file, []);
            
            // Assets
            fputcsv($file, ['ASSETS']);
            foreach ($reportData['assets'] as $asset) {
                fputcsv($file, [$asset['account_code'], $asset['account_name'], $asset['balance']]);
            }
            fputcsv($file, ['Total Assets', '', $reportData['summary']['total_assets']]);
            fputcsv($file, []);
            
            // Liabilities
            fputcsv($file, ['LIABILITIES']);
            foreach ($reportData['liabilities'] as $liability) {
                fputcsv($file, [$liability['account_code'], $liability['account_name'], $liability['balance']]);
            }
            fputcsv($file, ['Total Liabilities', '', $reportData['summary']['total_liabilities']]);
            fputcsv($file, []);
            
            // Equity
            fputcsv($file, ['EQUITY']);
            foreach ($reportData['equity'] as $eq) {
                fputcsv($file, [$eq['account_code'], $eq['account_name'], $eq['balance']]);
            }
            fputcsv($file, ['Total Equity', '', $reportData['summary']['total_equity']]);
            fputcsv($file, []);
            
            fputcsv($file, ['Total Liabilities + Equity', '', $reportData['summary']['total_liabilities_and_equity']]);
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}