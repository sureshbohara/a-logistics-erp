<?php

namespace App\Services\HR;

use App\Models\HR\{LeaveRequest, LeaveBalance, LeaveType, Holiday, WorkingHour};
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;

class LeaveRequestService extends BaseService
{
    protected array $filterable = ['status', 'employee_id', 'leave_type_id'];
    protected array $relations  = ['employee', 'leaveType', 'approvedBy'];
    protected string $defaultSort = 'from_date';

    protected function model(): string
    {
        return LeaveRequest::class;
    }

    // ─── Create ───────────────────────────────────────────────
    public function createWithBalance(array $data): LeaveRequest
    {
        $from = Carbon::parse($data['from_date']);
        $to   = Carbon::parse($data['to_date']);

        if ($to->lessThan($from)) {
            throw new \Exception('End date must be after start date.');
        }

        // Working days calculation (weekend + holiday)
        $data['total_days'] = $this->calculateWorkingDays(
            $data['from_date'], $data['to_date'], Auth::user()->tenant_id
        );

        if ($data['total_days'] <= 0) {
            throw new \Exception('Selected dates contain no working days.');
        }

        $data['status'] = $data['status'] ?? 'pending';

        $this->ensureNoOverlap($data['employee_id'], $data['from_date'], $data['to_date']);

        $balance = $this->findBalance($data['employee_id'], $data['leave_type_id'], $from->year);
        if ($balance) {
            if ((float) $balance->available < (float) $data['total_days']) {
                throw new \Exception("Insufficient leave balance. Available: {$balance->available} days, required: {$data['total_days']}.");
            }
            $balance->pending   = (float) $balance->pending + (float) $data['total_days'];
            $balance->available = (float) $balance->available - (float) $data['total_days'];
            $balance->save();
        }

        return parent::create($data);
    }

    // ─── Update ───────────────────────────────────────────────
    public function updateWithBalance(LeaveRequest $leaveRequest, array $data): LeaveRequest
    {
        $from = Carbon::parse($data['from_date']);
        $to   = Carbon::parse($data['to_date']);

        if ($to->lessThan($from)) {
            throw new \Exception('End date must be after start date.');
        }

        $data['total_days'] = $this->calculateWorkingDays(
            $data['from_date'], $data['to_date'], Auth::user()->tenant_id
        );

        if ($data['total_days'] <= 0) {
            throw new \Exception('Selected dates contain no working days.');
        }

        $this->ensureNoOverlap($data['employee_id'], $data['from_date'], $data['to_date'], $leaveRequest->id);

        return parent::update($leaveRequest, $data);
    }

    // ─── Approve ──────────────────────────────────────────────
    public function approve(LeaveRequest $leaveRequest): LeaveRequest
    {
        if ($leaveRequest->status !== 'pending') {
            throw new \Exception('Only pending requests can be approved.');
        }

        $balance = $this->findBalance(
            $leaveRequest->employee_id,
            $leaveRequest->leave_type_id,
            Carbon::parse($leaveRequest->from_date)->year
        );
        if ($balance) {
            $balance->pending = max(0, (float) $balance->pending - (float) $leaveRequest->total_days);
            $balance->used    = (float) $balance->used + (float) $leaveRequest->total_days;
            $balance->save();
        }

        $leaveRequest->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);

        return $leaveRequest->refresh();
    }

    // ─── Reject ───────────────────────────────────────────────
    public function reject(LeaveRequest $leaveRequest, ?string $reason = null): LeaveRequest
    {
        if ($leaveRequest->status !== 'pending') {
            throw new \Exception('Only pending requests can be rejected.');
        }

        $balance = $this->findBalance(
            $leaveRequest->employee_id,
            $leaveRequest->leave_type_id,
            Carbon::parse($leaveRequest->from_date)->year
        );
        if ($balance) {
            $balance->pending   = max(0, (float) $balance->pending - (float) $leaveRequest->total_days);
            $balance->available = (float) $balance->available + (float) $leaveRequest->total_days;
            $balance->save();
        }

        $leaveRequest->update([
            'status'           => 'rejected',
            'approved_by'      => Auth::id(),
            'approved_at'      => now(),
            'approval_remarks' => $reason,
        ]);

        return $leaveRequest->refresh();
    }

    // ─── Dropdown ─────────────────────────────────────────────
    public function getDropdownData(): array
    {
        return [
            'employees'  => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->orderBy('first_name')->get(),
            'leaveTypes' => LeaveType::active()
                ->select('id', 'leave_code', 'leave_name')
                ->orderBy('leave_name')->get(),
        ];
    }

    // ───Working days calculator ──────────────────────
    protected function calculateWorkingDays(string $from, string $to, string $tenantId): float
    {
        $fromDate = Carbon::parse($from)->startOfDay();
        $toDate   = Carbon::parse($to)->startOfDay();

        // Holidays in range (exclude non-recurring logic — simple approach)
        $holidays = Holiday::where('tenant_id', $tenantId)
            ->whereBetween('holiday_date', [$fromDate->toDateString(), $toDate->toDateString()])
            ->pluck('holiday_date')
            ->map(fn ($d) => Carbon::parse($d)->toDateString())
            ->toArray();

        // Preload week schedule (7 queries → 1)
        $schedule = WorkingHour::where('tenant_id', $tenantId)
            ->get()
            ->keyBy('day_of_week');

        $workingDays = 0.0;
        $cursor = $fromDate->copy();

        while ($cursor->lte($toDate)) {
            $dayName   = strtolower($cursor->format('l'));
            $wh        = $schedule->get($dayName);
            $isHoliday = in_array($cursor->toDateString(), $holidays);

            if ($wh?->is_working_day && !$isHoliday) {
                $workingDays += $wh->is_half_day ? 0.5 : 1;
            }

            $cursor->addDay();
        }

        return $workingDays;
    }

    // ─── Helpers ──────────────────────────────────────────────
    protected function findBalance(string $employeeId, string $leaveTypeId, int $year): ?LeaveBalance
    {
        return LeaveBalance::where('employee_id', $employeeId)
            ->where('leave_type_id', $leaveTypeId)
            ->where('year', $year)
            ->first();
    }

    protected function ensureNoOverlap(string $employeeId, string $from, string $to, ?string $exceptId = null): void
    {
        $query = LeaveRequest::where('employee_id', $employeeId)
            ->whereIn('status', ['pending', 'approved'])
            ->where(function ($q) use ($from, $to) {
                $q->whereBetween('from_date', [$from, $to])
                  ->orWhereBetween('to_date', [$from, $to])
                  ->orWhere(fn ($q2) => $q2->where('from_date', '<=', $from)->where('to_date', '>=', $to));
            });

        if ($exceptId) $query->where('id', '!=', $exceptId);

        if ($query->exists()) {
            throw new \Exception('Overlapping leave request exists for this employee.');
        }
    }
}