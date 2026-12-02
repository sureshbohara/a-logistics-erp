<?php

namespace App\Services\HR;

use App\Models\HR\{Attendance, WorkingHour};
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;

class AttendanceService extends BaseService
{
    protected array $filterable = ['employee_id', 'status'];
    protected array $relations  = ['employee'];
    protected string $defaultSort = 'attendance_date';

    protected function model(): string
    {
        return Attendance::class;
    }

    // ─── Manual create ────────────────────────────────────────
    public function create(array $data): Attendance
    {
        $data = $this->hydrateWorkedHours($data);
        return parent::create($data);
    }

    public function update($model, array $data): Attendance
    {
        $data = $this->hydrateWorkedHours($data);
        return parent::update($model, $data);
    }

    // ─── Check-in ─────────────────────────────────────────────
    public function checkIn(string $employeeId): Attendance
    {
        $tenantId = Auth::user()->tenant_id;
        $today    = now()->toDateString();

        // Non-working day check
        $todayWH = WorkingHour::getTodayHours($tenantId);
        if ($todayWH && !$todayWH->is_working_day) {
            throw new \Exception('Today is not a working day.');
        }

        $attendance = Attendance::where('tenant_id', $tenantId)
            ->where('employee_id', $employeeId)
            ->where('attendance_date', $today)
            ->first();

        if ($attendance && $attendance->check_in_at) {
            throw new \Exception('Already checked in today.');
        }

        // Late detection (15 min grace)
        $status = 'present';
        if ($todayWH && $todayWH->start_time) {
            $expectedStart = Carbon::parse($today . ' ' . $todayWH->start_time);
            if (now()->greaterThan($expectedStart->copy()->addMinutes(15))) {
                $status = 'late';
            }
        }

        $payload = [
            'check_in_at' => now(),
            'check_in_ip' => request()->ip(),
            'status'      => $status,
        ];

        if ($attendance) {
            $attendance->update($payload);
            return $attendance->fresh();
        }

        return Attendance::create(array_merge($payload, [
            'employee_id'     => $employeeId,
            'attendance_date' => $today,
            'tenant_id'       => $tenantId,
        ]));
    }

    // ─── Check-out ────────────────────────────────────────────
    public function checkOut(string $employeeId): Attendance
    {
        $tenantId = Auth::user()->tenant_id;
        $today    = now()->toDateString();

        $attendance = Attendance::where('tenant_id', $tenantId)
            ->where('employee_id', $employeeId)
            ->where('attendance_date', $today)
            ->first();

        if (!$attendance || !$attendance->check_in_at) {
            throw new \Exception('You must check in first.');
        }
        if ($attendance->check_out_at) {
            throw new \Exception('Already checked out today.');
        }

        $checkOut = now();
        $workedHours = round(
            Carbon::parse($attendance->check_in_at)->diffInMinutes($checkOut, true) / 60,
            2
        );

        // Half-day / Overtime detection
        $todayWH       = WorkingHour::getTodayHours($tenantId);
        $status        = $attendance->status;
        $overtimeHours = 0;

        if ($todayWH && $todayWH->is_working_day) {
            $standard = $todayWH->standardHours();

            if ($standard > 0 && $workedHours < $standard / 2) {
                $status = 'half_day';
            }

            if ($standard > 0 && $workedHours > $standard) {
                $overtimeHours = round($workedHours - $standard, 2);
            }
        }

        $attendance->update([
            'check_out_at'   => $checkOut,
            'check_out_ip'   => request()->ip(),
            'worked_hours'   => $workedHours,
            'overtime_hours' => $overtimeHours,
            'status'         => $status,
        ]);

        return $attendance->fresh();
    }

    // ─── Dropdown ─────────────────────────────────────────────
    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->orderBy('first_name')
                ->get(),
        ];
    }

    // ─── Manual entry: worked_hours + overtime auto-calc ──────
    protected function hydrateWorkedHours(array $data): array
    {
        if (!empty($data['check_in_at']) && !empty($data['check_out_at'])) {
            $in  = Carbon::parse($data['check_in_at']);
            $out = Carbon::parse($data['check_out_at']);

            if ($out->greaterThan($in)) {
                $worked = round($in->diffInMinutes($out, true) / 60, 2);
                $data['worked_hours'] = $worked;

                // Overtime based on that date's working hours
                $tenantId = Auth::user()->tenant_id;
                $dayName  = strtolower($in->format('l'));
                $wh = WorkingHour::where('tenant_id', $tenantId)
                    ->where('day_of_week', $dayName)->first();

                if ($wh && $wh->is_working_day) {
                    $standard = $wh->standardHours();
                    $data['overtime_hours'] = ($standard > 0 && $worked > $standard)
                        ? round($worked - $standard, 2) : 0;
                } else {
                    $data['overtime_hours'] = $worked;  
                }
            } else {
                $data['worked_hours']   = 0;
                $data['overtime_hours'] = 0;
            }
        } else {
            $data['worked_hours']   = 0;
            $data['overtime_hours'] = 0;
        }

        return $data;
    }
}