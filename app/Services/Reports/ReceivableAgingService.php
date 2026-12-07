<?php

namespace App\Services\Reports;

use App\Models\Finance\Invoice;
use App\Models\CRM\Customer;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class ReceivableAgingService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $asOfDate = $filters['as_of_date'] ?? now()->toDateString();
        $customerId = $filters['customer_id'] ?? null;

        $query = Invoice::where('tenant_id', $tenantId)
            ->whereIn('status', ['sent', 'partial', 'overdue'])
            ->where('balance_amount', '>', 0)
            ->whereDate('invoice_date', '<=', $asOfDate)
            ->with(['customer:id,company_name,customer_code']);

        if ($customerId) $query->where('customer_id', $customerId);

        $invoices = $query->get();
        $asOf = Carbon::parse($asOfDate);

        $agedData = $invoices->map(function ($invoice) use ($asOf) {
            $daysOverdue = $invoice->due_date 
                ? $asOf->diffInDays(Carbon::parse($invoice->due_date), false)
                : $asOf->diffInDays($invoice->invoice_date, false);

            $current = 0; $d30 = 0; $d60 = 0; $d90 = 0; $over90 = 0;

            if ($daysOverdue <= 0) $current = (float) $invoice->balance_amount;
            elseif ($daysOverdue <= 30) $d30 = (float) $invoice->balance_amount;
            elseif ($daysOverdue <= 60) $d60 = (float) $invoice->balance_amount;
            elseif ($daysOverdue <= 90) $d90 = (float) $invoice->balance_amount;
            else $over90 = (float) $invoice->balance_amount;

            return [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'customer_name' => $invoice->customer?->company_name ?? 'Unknown',
                'invoice_date' => $invoice->invoice_date,
                'due_date' => $invoice->due_date,
                'days_overdue' => max(0, (int) $daysOverdue),
                'balance_amount' => (float) $invoice->balance_amount,
                'current' => $current, 'days_30' => $d30, 'days_60' => $d60, 
                'days_90' => $d90, 'over_90' => $over90,
            ];
        });

        $customerSummary = $agedData->groupBy('customer_name')->map(function ($items, $name) {
            return [
                'customer_name' => $name,
                'count' => $items->count(),
                'total' => round($items->sum('balance_amount'), 2),
                'current' => round($items->sum('current'), 2),
                'days_30' => round($items->sum('days_30'), 2),
                'days_60' => round($items->sum('days_60'), 2),
                'days_90' => round($items->sum('days_90'), 2),
                'over_90' => round($items->sum('over_90'), 2),
            ];
        })->values();

        return [
            'summary' => [
                'total_invoices' => $agedData->count(),
                'total_receivable' => round($agedData->sum('balance_amount'), 2),
                'current' => round($agedData->sum('current'), 2),
                'days_30' => round($agedData->sum('days_30'), 2),
                'days_60' => round($agedData->sum('days_60'), 2),
                'days_90' => round($agedData->sum('days_90'), 2),
                'over_90' => round($agedData->sum('over_90'), 2),
            ],
            'customers' => $customerSummary,
            'invoices' => $agedData,
        ];
    }

    public function getDropdownData(): array
    {
        return [
            'customers' => Customer::where('tenant_id', Auth::user()->tenant_id)
                ->where('status', 'active')->select('id', 'company_name')->orderBy('company_name')->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->company_name])->values(),
        ];
    }
}