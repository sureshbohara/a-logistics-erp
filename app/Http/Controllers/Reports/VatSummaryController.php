<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\VatSummaryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VatSummaryController extends Controller
{
    public function __construct(protected VatSummaryService $service)
    {
    }

   
    public function index(Request $request){
        $filters = $request->only(['date_from', 'date_to']);
        
        return Inertia::render('Reports/VatSummary/Index', [
            'filters' => $filters,
            'data' => $this->service->getReport($filters),
        ]);
    }

 
    public function export(Request $request){
        $filters = $request->only(['date_from', 'date_to']);
        $reportData = $this->service->getReport($filters);
        
        $filename = 'vat-summary-' . now()->format('Y-m-d_H-i-s') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($reportData, $filters) {
            $file = fopen('php://output', 'w');
            
            // Metadata
            fputcsv($file, ['VAT Summary Report']);
            fputcsv($file, ['Date Range:', ($filters['date_from'] ?? 'N/A') . ' to ' . ($filters['date_to'] ?? 'N/A')]);
            fputcsv($file, []);
            
            // Output VAT Section
            fputcsv($file, ['OUTPUT VAT (Sales)']);
            fputcsv($file, ['Tax Rate %', 'Taxable Amount', 'VAT Amount', 'Invoice Count']);
            
            foreach ($reportData['output_vat'] as $vat) {
                fputcsv($file, [
                    $vat['rate'] . '%',
                    $vat['taxable_amount'],
                    $vat['vat_amount'],
                    $vat['invoice_count'],
                ]);
            }
            
            fputcsv($file, ['Total Output VAT:', '', $reportData['summary']['total_output_vat'], '']);
            fputcsv($file, []);
            
            // Input VAT Section
            fputcsv($file, ['INPUT VAT (Purchase)']);
            fputcsv($file, ['Tax Rate %', 'Taxable Amount', 'VAT Amount', 'Bill Count']);
            
            foreach ($reportData['input_vat'] as $vat) {
                fputcsv($file, [
                    $vat['rate'] . '%',
                    $vat['taxable_amount'],
                    $vat['vat_amount'],
                    $vat['bill_count'],
                ]);
            }
            
            fputcsv($file, ['Total Input VAT:', '', $reportData['summary']['total_input_vat'], '']);
            fputcsv($file, []);
            
            // Net VAT
            fputcsv($file, ['NET VAT ' . strtoupper($reportData['summary']['net_vat_status']) . ':', '', abs($reportData['summary']['net_vat_payable']), '']);
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}