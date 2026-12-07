<?php

namespace App\Services\Reports;

use App\Models\Finance\Bill;
use App\Models\CRM\Supplier;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class PayableAgingService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $asOfDate = $filters['as_of_date'] ?? now()->toDateString();
        $supplierId = $filters['supplier_id'] ?? null;

        $query = Bill::where('tenant_id', $tenantId)
            ->whereIn('status', ['received', 'partial', 'overdue'])
            ->where('balance_amount', '>', 0)
            ->whereDate('bill_date', '<=', $asOfDate)
            ->with(['supplier:id,company_name,supplier_code']);

        if ($supplierId) {
            $query->where('supplier_id', $supplierId);
        }

        $bills = $query->get();
        $asOf = Carbon::parse($asOfDate);

        $agedData = $bills->map(function ($bill) use ($asOf) {
            $daysOverdue = $bill->due_date 
                ? $asOf->diffInDays(Carbon::parse($bill->due_date), false)
                : $asOf->diffInDays($bill->bill_date, false);

            $current = 0;
            $d30 = 0;
            $d60 = 0;
            $d90 = 0;
            $over90 = 0;

            if ($daysOverdue <= 0) {
                $current = (float) $bill->balance_amount;
            } elseif ($daysOverdue <= 30) {
                $d30 = (float) $bill->balance_amount;
            } elseif ($daysOverdue <= 60) {
                $d60 = (float) $bill->balance_amount;
            } elseif ($daysOverdue <= 90) {
                $d90 = (float) $bill->balance_amount;
            } else {
                $over90 = (float) $bill->balance_amount;
            }

            return [
                'id' => $bill->id,
                'bill_number' => $bill->bill_number,
                'supplier_name' => $bill->supplier?->company_name ?? 'Unknown',
                'bill_date' => $bill->bill_date,
                'due_date' => $bill->due_date,
                'days_overdue' => max(0, (int) $daysOverdue),
                'balance_amount' => (float) $bill->balance_amount,
                'current' => $current,
                'days_30' => $d30,
                'days_60' => $d60,
                'days_90' => $d90,
                'over_90' => $over90,
            ];
        });

        $supplierSummary = $agedData->groupBy('supplier_name')->map(function ($items, $name) {
            return [
                'supplier_name' => $name,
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
                'total_bills' => $agedData->count(),
                'total_payable' => round($agedData->sum('balance_amount'), 2),
                'current' => round($agedData->sum('current'), 2),
                'days_30' => round($agedData->sum('days_30'), 2),
                'days_60' => round($agedData->sum('days_60'), 2),
                'days_90' => round($agedData->sum('days_90'), 2),
                'over_90' => round($agedData->sum('over_90'), 2),
            ],
            'suppliers' => $supplierSummary,
            'bills' => $agedData,
        ];
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::where('tenant_id', Auth::user()->tenant_id)
                ->where('status', 'active')
                ->select('id', 'company_name')
                ->orderBy('company_name')
                ->get()
                ->map(fn($c) => ['value' => (string) $c->id, 'label' => $c->company_name])
                ->values(),
        ];
    }
}