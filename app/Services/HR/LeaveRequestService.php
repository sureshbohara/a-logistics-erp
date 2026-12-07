<?php

namespace App\Services\HR;

use App\Models\HR\{LeaveRequest, LeaveBalance, LeaveType, WorkingHour, Holiday, Attendance};
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class LeaveRequestService extends BaseService
{
    protected array $filterable = ['employee_id', 'status', 'leave_type_id'];
    protected array $relations  = ['employee', 'leaveType', 'approvedBy'];
    protected string $defaultSort = 'created_at';

    protected function model(): string
    {
        return LeaveRequest::class;
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->orderBy('first_name')
                ->get(),  
            'leaveTypes' => LeaveType::active()
                ->select('id', 'leave_name')
                ->orderBy('leave_name')
                ->get(),
        ];
    }

    public function createWithBalance(array $data): LeaveRequest
    {
        $tenantId = auth()->user()->tenant_id;
        $leaveType = LeaveType::findOrFail($data['leave_type_id']);
        
        $totalDays = $this->calculateWorkingDays($data['from_date'], $data['to_date'], $tenantId);

        if ($totalDays <= 0) {
            throw new \Exception('Selected dates contain no working days.');
        }

        return DB::transaction(function () use ($data, $leaveType, $totalDays, $tenantId) {
            $balance = $this->getOrCreateBalance($tenantId, $data['employee_id'], $leaveType->id, Carbon::parse($data['from_date'])->year);
            
            if ($balance->available < $totalDays) {
                throw new \Exception("Insufficient leave balance. Available: {$balance->available}, Required: {$totalDays}");
            }

            $balance->increment('pending', $totalDays);
            $balance->decrement('available', $totalDays);

            $data['total_days'] = $totalDays;
            $data['status'] = $leaveType->requires_approval ? 'pending' : 'approved';
            $data['tenant_id'] = $tenantId;
            $data['created_by'] = auth()->id();

            $request = LeaveRequest::create($data);

            if (!$leaveType->requires_approval) {
                $this->approve($request);
            }

            return $request->fresh(['employee', 'leaveType']);
        });
    }

    public function updateWithBalance(LeaveRequest $request, array $data): LeaveRequest
    {
        return DB::transaction(function () use ($request, $data) {
            if ($request->status === 'approved') {
                throw new \Exception('Approved leave requests cannot be updated. Please reject and create a new one.');
            }

            $oldDays = $request->total_days;
            $newDays = $this->calculateWorkingDays($data['from_date'], $data['to_date'], $request->tenant_id);

            if ($newDays <= 0) {
                throw new \Exception('Selected dates contain no working days.');
            }

            $data['total_days'] = $newDays;
            $data['updated_by'] = auth()->id();

            $balance = $this->getBalance($request->tenant_id, $request->employee_id, $request->leave_type_id, Carbon::parse($data['from_date'])->year);
            
            if ($balance) {
                $balance->decrement('pending', $oldDays);
                $balance->increment('available', $oldDays);

                if ($balance->available < $newDays) {
                    throw new \Exception("Insufficient leave balance for updated dates. Available: {$balance->available}, Required: {$newDays}");
                }

                $balance->decrement('available', $newDays);
                $balance->increment('pending', $newDays);
            }

            $request->update($data);
            return $request->fresh(['employee', 'leaveType']);
        });
    }


    public function approve(LeaveRequest $request, ?string $remarks = null): LeaveRequest
    {
        if ($request->status === 'approved') {
            throw new \Exception('Leave request is already approved.');
        }

        return DB::transaction(function () use ($request, $remarks) {
            $balance = $this->getBalance($request->tenant_id, $request->employee_id, $request->leave_type_id, Carbon::parse($request->from_date)->year);
            if ($balance) {
                $balance->decrement('pending', $request->total_days);
                $balance->increment('used', $request->total_days);
            }

            $this->syncAttendanceForLeave($request);

            $request->update([
                'status'           => 'approved',
                'approved_by'      => auth()->id(),
                'approved_at'      => now(),
                'approval_remarks' => $remarks ?? 'Approved',
                'updated_by'       => auth()->id(),
            ]);

            return $request->fresh(['employee', 'leaveType', 'approvedBy']);
        });
    }

    public function reject(LeaveRequest $request, ?string $remarks): LeaveRequest
    {
        if ($request->status !== 'pending') {
            throw new \Exception('Only pending requests can be rejected.');
        }

        return DB::transaction(function () use ($request, $remarks) {
            $balance = $this->getBalance($request->tenant_id, $request->employee_id, $request->leave_type_id, Carbon::parse($request->from_date)->year);
            if ($balance) {
                $balance->decrement('pending', $request->total_days);
                $balance->increment('available', $request->total_days);
            }

            $request->update([
                'status'           => 'rejected',
                'approved_by'      => auth()->id(),
                'approved_at'      => now(),
                'approval_remarks' => $remarks ?? 'Rejected',
                'updated_by'       => auth()->id(),
            ]);

            return $request->fresh(['employee', 'leaveType', 'approvedBy']);
        });
    }

    public function delete($model): bool
    {
        return DB::transaction(function () use ($model) {
            $balance = $this->getBalance($model->tenant_id, $model->employee_id, $model->leave_type_id, Carbon::parse($model->from_date)->year);

            if ($model->status === 'pending' && $balance) {
                $balance->decrement('pending', $model->total_days);
                $balance->increment('available', $model->total_days);
            } elseif ($model->status === 'approved' && $balance) {
                $balance->decrement('used', $model->total_days);
                $balance->increment('available', $model->total_days);
                
                Attendance::where('tenant_id', $model->tenant_id)
                    ->where('employee_id', $model->employee_id)
                    ->whereBetween('attendance_date', [$model->from_date, $model->to_date])
                    ->where('remarks', 'like', '%Leave Request: ' . $model->id . '%')
                    ->delete();
            }

            return $model->delete();
        });
    }

    protected function calculateWorkingDays(string $startDate, string $endDate, string $tenantId): float
    {
        $start = Carbon::parse($startDate)->startOfDay();
        $end = Carbon::parse($endDate)->startOfDay();
        
        if ($end->lt($start)) return 0;

        $holidays = Holiday::where('tenant_id', $tenantId)
            ->whereBetween('holiday_date', [$start, $end])
            ->pluck('holiday_date')
            ->map(fn($d) => Carbon::parse($d)->toDateString())
            ->toArray();

        $days = 0;
        $cursor = $start->copy();

        while ($cursor->lte($end)) {
            $dayName = strtolower($cursor->format('l'));
            $wh = WorkingHour::where('tenant_id', $tenantId)->where('day_of_week', $dayName)->first();

            if ($wh && $wh->is_working_day && !in_array($cursor->toDateString(), $holidays)) {
                $days += $wh->is_half_day ? 0.5 : 1.0;
            }
            $cursor->addDay();
        }

        return round($days, 2);
    }

    protected function syncAttendanceForLeave(LeaveRequest $request): void
    {
        $start = Carbon::parse($request->from_date);
        $end = Carbon::parse($request->to_date);

        for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
            Attendance::updateOrCreate(
                [
                    'tenant_id'       => $request->tenant_id,
                    'employee_id'     => $request->employee_id,
                    'attendance_date' => $date->toDateString(),
                ],
                [
                    'status'     => 'leave',
                    'remarks'    => 'Auto-generated via Approved Leave Request: ' . $request->id,
                    'updated_by' => auth()->id(),
                ]
            );
        }
    }

    protected function getOrCreateBalance(string $tenantId, string $employeeId, string $leaveTypeId, int $year): LeaveBalance
    {
        $balance = $this->getBalance($tenantId, $employeeId, $leaveTypeId, $year);
        
        if (!$balance) {
            $leaveType = LeaveType::find($leaveTypeId);
            $balance = LeaveBalance::create([
                'tenant_id'       => $tenantId,
                'employee_id'     => $employeeId,
                'leave_type_id'   => $leaveTypeId,
                'year'            => $year,
                'allocated'       => $leaveType->annual_quota,
                'used'            => 0,
                'pending'         => 0,
                'carried_forward' => 0,
                'available'       => $leaveType->annual_quota,
                'created_by'      => auth()->id(),
            ]);
        }
        
        return $balance;
    }

    protected function getBalance(string $tenantId, string $employeeId, string $leaveTypeId, int $year): ?LeaveBalance
    {
        return LeaveBalance::where('tenant_id', $tenantId)
            ->where('employee_id', $employeeId)
            ->where('leave_type_id', $leaveTypeId)
            ->where('year', $year)
            ->first();
    }
}