<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\GeneralLedgerService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GeneralLedgerController extends Controller
{
    public function __construct(protected GeneralLedgerService $service)
    {
    }


    public function index(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'account_id']);
        $reportData = $this->service->getReport($filters);
        $dropdownData = $this->service->getDropdownData();
        return Inertia::render('Reports/GeneralLedger/Index', [
            'filters' => $filters,
            'data' => $reportData,
            'accounts' => $dropdownData['accounts'],
        ]);
    }

    
    public function export(Request $request){
        $filters = $request->only(['date_from', 'date_to', 'account_id']);
        $reportData = $this->service->getReport($filters);
        
        $filename = 'general-ledger-' . now()->format('Y-m-d_H-i-s') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($reportData, $filters) {
            $file = fopen('php://output', 'w');
            
       
            fputcsv($file, ['Report: General Ledger']);
            fputcsv($file, ['Date Range:', ($filters['date_from'] ?? 'N/A') . ' to ' . ($filters['date_to'] ?? 'N/A')]);
            fputcsv($file, []);
            
            // Summary
            fputcsv($file, ['Opening Balance:', $reportData['summary']['opening_balance']]);
            fputcsv($file, ['Total Debit:', $reportData['summary']['total_debit']]);
            fputcsv($file, ['Total Credit:', $reportData['summary']['total_credit']]);
            fputcsv($file, ['Closing Balance:', $reportData['summary']['closing_balance']]);
            fputcsv($file, []);
            

            fputcsv($file, [
                'Date',
                'Entry #',
                'Description',
                'Account Code',
                'Account Name',
                'Debit',
                'Credit',
                'Running Balance'
            ]);

      
            foreach ($reportData['transactions'] as $transaction) {
                fputcsv($file, [
                    $transaction['date'],
                    $transaction['entry_number'],
                    $transaction['description'],
                    $transaction['account_code'],
                    $transaction['account_name'],
                    $transaction['debit'],
                    $transaction['credit'],
                    $transaction['balance'],
                ]);
            }
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}