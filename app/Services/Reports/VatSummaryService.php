<?php

namespace App\Services\Reports;

use App\Models\Finance\{Invoice, Bill};
use App\Models\Master\TaxRate;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class VatSummaryService
{
   
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

  
        $outputVat = Invoice::where('tenant_id', $tenantId)
            ->whereBetween('invoice_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['sent', 'partial', 'paid', 'overdue'])
            ->select('tax_rate', 'tax_amount', 'subtotal')
            ->get()
            ->groupBy('tax_rate')
            ->map(function ($invoices, $rate) {
                return [
                    'rate' => (float) $rate,
                    'taxable_amount' => round($invoices->sum('subtotal'), 2),
                    'vat_amount' => round($invoices->sum('tax_amount'), 2),
                    'invoice_count' => $invoices->count(),
                ];
            })
            ->values();

  
        $inputVat = Bill::where('tenant_id', $tenantId)
            ->whereBetween('bill_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['received', 'partial', 'paid', 'overdue'])
            ->select('tax_rate', 'tax_amount', 'subtotal')
            ->get()
            ->groupBy('tax_rate')
            ->map(function ($bills, $rate) {
                return [
                    'rate' => (float) $rate,
                    'taxable_amount' => round($bills->sum('subtotal'), 2),
                    'vat_amount' => round($bills->sum('tax_amount'), 2),
                    'bill_count' => $bills->count(),
                ];
            })
            ->values();

        
        $totalOutputVat = $outputVat->sum('vat_amount');
        $totalInputVat = $inputVat->sum('vat_amount');
        $netVatPayable = $totalOutputVat - $totalInputVat;


        $taxRates = TaxRate::where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->select('id', 'tax_name', 'tax_code', 'rate')
            ->orderBy('rate')
            ->get();

        return [
            'summary' => [
                'total_output_vat' => round($totalOutputVat, 2),
                'total_input_vat' => round($totalInputVat, 2),
                'net_vat_payable' => round($netVatPayable, 2),
                'net_vat_status' => $netVatPayable >= 0 ? 'payable' : 'receivable',
            ],
            'output_vat' => $outputVat,
            'input_vat' => $inputVat,
            'tax_rates' => $taxRates,
        ];
    }
}