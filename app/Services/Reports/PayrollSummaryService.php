<?php

namespace App\Services\Reports;

use App\Models\HR\PayrollItem;
use App\Models\Organization\{Branch, Department};
use Illuminate\Support\Facades\Auth;

class PayrollSummaryService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        
        $month = $filters['month'] ?? now()->month;
        $year = $filters['year'] ?? now()->year;
        $branchId = $filters['branch_id'] ?? null;
        $departmentId = $filters['department_id'] ?? null;

        $query = PayrollItem::query()
            ->where('tenant_id', $tenantId)
            ->whereHas('payrollRun', function ($q) use ($month, $year) {
                $q->where('month', $month)->where('year', $year);
            })
            ->with([
                'employee:id,employee_code,first_name,last_name,email,branch_id,department_id',
                'employee.branch:id,branch_name',
                'employee.department:id,department_name',
            ]);

        if ($branchId) {
            $query->whereHas('employee', fn($q) => $q->where('branch_id', $branchId));
        }

        if ($departmentId) {
            $query->whereHas('employee', fn($q) => $q->where('department_id', $departmentId));
        }

        $items = $query->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'employee_code' => $item->employee?->employee_code,
                'employee_name' => trim(($item->employee?->first_name ?? '') . ' ' . ($item->employee?->last_name ?? '')),
                'branch' => $item->employee?->branch?->branch_name ?? 'N/A',
                'department' => $item->employee?->department?->department_name ?? 'N/A',
                'basic_salary' => (float) $item->basic_salary,
                'total_earnings' => (float) $item->total_earnings,
                'total_deductions' => (float) $item->total_deductions,
                'gross_salary' => (float) $item->gross_salary,
                'net_salary' => (float) $item->net_salary,
                'overtime_amount' => (float) $item->overtime_amount,
                'tax_amount' => (float) $item->tax_amount,
                'present_days' => (float) $item->present_days,
                'absent_days' => (float) $item->absent_days,
                'payment_status' => $item->payment_status,
            ];
        });

        $summary = [
            'total_employees' => $items->count(),
            'total_gross' => round($items->sum('gross_salary'), 2),
            'total_deductions' => round($items->sum('total_deductions'), 2),
            'total_net' => round($items->sum('net_salary'), 2),
            'total_overtime' => round($items->sum('overtime_amount'), 2),
            'total_tax' => round($items->sum('tax_amount'), 2),
            'paid_count' => $items->where('payment_status', 'paid')->count(),
            'pending_count' => $items->where('payment_status', 'pending')->count(),
        ];

        $departmentBreakdown = $items->groupBy('department')->map(function ($deptItems, $deptName) {
            return [
                'department' => $deptName,
                'count' => $deptItems->count(),
                'total_gross' => round($deptItems->sum('gross_salary'), 2),
                'total_net' => round($deptItems->sum('net_salary'), 2),
            ];
        })->values();

        return [
            'summary' => $summary,
            'employees' => $items,
            'department_breakdown' => $departmentBreakdown,
            'month' => $month,
            'year' => $year,
        ];
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'branches' => Branch::where('tenant_id', $tenantId)->where('status', 'active')
                ->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => Department::where('tenant_id', $tenantId)->where('is_active', true)
                ->select('id', 'department_name')->get()
                ->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
            'months' => collect(range(1, 12))->map(fn($m) => [
                'value' => (string)$m, 'label' => date('F', mktime(0, 0, 0, $m, 1))
            ]),
            'years' => collect(range(now()->year - 2, now()->year + 1))->map(fn($y) => [
                'value' => (string)$y, 'label' => (string)$y
            ])->reverse()->values(),
        ];
    }
}