<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\TrialBalanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TrialBalanceController extends Controller
{
    public function __construct(protected TrialBalanceService $service)
    {
    }

    
    public function index(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'show_zero_balances']);
        
        return Inertia::render('Reports/TrialBalance/Index', [
            'filters' => $filters,
            'data' => $this->service->getReport($filters),
        ]);
    }

  
    public function export(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'show_zero_balances']);
        $reportData = $this->service->getReport($filters);
        
        $filename = 'trial-balance-' . now()->format('Y-m-d_H-i-s') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($reportData, $filters) {
            $file = fopen('php://output', 'w');
            
       
            fputcsv($file, ['Report: Trial Balance']);
            fputcsv($file, ['Date Range:', ($filters['date_from'] ?? 'N/A') . ' to ' . ($filters['date_to'] ?? 'N/A')]);
            fputcsv($file, []);
            
            
            fputcsv($file, [
                'Account Code', 'Account Name', 
                'Opening Debit', 'Opening Credit',
                'Period Debit', 'Period Credit',
                'Closing Debit', 'Closing Credit'
            ]);

       
            foreach ($reportData['accounts'] as $account) {
                fputcsv($file, [
                    $account['account_code'],
                    $account['account_name'],
                    $account['opening_debit'],
                    $account['opening_credit'],
                    $account['period_debit'],
                    $account['period_credit'],
                    $account['closing_debit'],
                    $account['closing_credit'],
                ]);
            }
            
 
            fputcsv($file, []);
            fputcsv($file, [
                '', 'TOTALS',
                $reportData['summary']['total_opening_debit'],
                $reportData['summary']['total_opening_credit'],
                $reportData['summary']['total_period_debit'],
                $reportData['summary']['total_period_credit'],
                $reportData['summary']['total_closing_debit'],
                $reportData['summary']['total_closing_credit'],
            ]);
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}