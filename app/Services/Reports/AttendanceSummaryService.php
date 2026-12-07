<?php

namespace App\Services\Reports;

use App\Models\HR\Attendance;
use App\Models\Organization\{Branch, Department, Employee};
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class AttendanceSummaryService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

        $query = Employee::where('tenant_id', $tenantId)->where('status', 'active')
            ->with(['branch:id,branch_name', 'department:id,department_name']);

        if ($filters['branch_id'] ?? null) $query->where('branch_id', $filters['branch_id']);
        if ($filters['department_id'] ?? null) $query->where('department_id', $filters['department_id']);

        $employees = $query->get();

        $employeeData = $employees->map(function ($emp) use ($tenantId, $dateFrom, $dateTo) {
            $att = Attendance::where('tenant_id', $tenantId)->where('employee_id', $emp->id)
                ->whereBetween('attendance_date', [$dateFrom, $dateTo])->get();

            $present = $att->where('status', 'present')->count();
            $absent = $att->where('status', 'absent')->count();
            $leave = $att->where('status', 'leave')->count();
            $holiday = $att->where('status', 'holiday')->count();
            $late = $att->where('status', 'late')->count();
            $halfDay = $att->where('status', 'half_day')->count();

            $workedHours = $att->sum('worked_hours');
            $overtime = $att->sum('overtime_hours');

            $workingDays = max(1, (int) Carbon::parse($dateFrom)->diffInDays(Carbon::parse($dateTo)) - $holiday);
            $rate = round((($present + $halfDay * 0.5) / $workingDays) * 100, 1);

            return [
                'id' => $emp->id,
                'code' => $emp->employee_code,
                'name' => trim($emp->first_name . ' ' . $emp->last_name),
                'branch' => $emp->branch?->branch_name ?? 'N/A',
                'department' => $emp->department?->department_name ?? 'N/A',
                'present' => $present, 'absent' => $absent, 'leave' => $leave,
                'holiday' => $holiday, 'late' => $late, 'half_day' => $halfDay,
                'worked_hours' => round($workedHours, 2),
                'overtime' => round($overtime, 2),
                'rate' => $rate,
            ];
        });

        return [
            'summary' => [
                'total' => $employeeData->count(),
                'total_present' => $employeeData->sum('present'),
                'total_absent' => $employeeData->sum('absent'),
                'total_leave' => $employeeData->sum('leave'),
                'total_overtime' => round($employeeData->sum('overtime'), 2),
                'avg_rate' => $employeeData->count() > 0 ? round($employeeData->avg('rate'), 1) : 0,
            ],
            'employees' => $employeeData,
        ];
    }

    public function getDropdownData(): array
    {
        $tid = Auth::user()->tenant_id;
        return [
            'branches' => Branch::where('tenant_id', $tid)->where('status', 'active')
                ->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => Department::where('tenant_id', $tid)->where('is_active', true)
                ->select('id', 'department_name')->get()->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
        ];
    }
}