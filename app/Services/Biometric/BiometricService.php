<?php

namespace App\Services\Biometric;

use App\Models\HR\Attendance;
use App\Models\HR\WorkingHour;
use App\Models\Biometric\BiometricDevice;
use App\Models\Biometric\BiometricLog;
use App\Models\Biometric\EmployeeBiometricRegistration;
use App\Models\Organization\Branch;
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class BiometricService extends BaseService
{
    protected array $filterable = [
        'device_type',
        'branch_id',
        'is_active',
    ];

    protected array $relations = [
        'branch',
    ];

    protected function model(): string
    {
        return BiometricDevice::class;
    }

    public function processAttendancePush(BiometricDevice $device, array $data): void
    {
        $rawData = $data['attlog'] ?? $data['Attendance'] ?? '';

        if (empty($rawData)) {
            Log::warning('Empty biometric attendance data.', [
                'device_id' => $device->id,
            ]);

            return;
        }

        $lines = preg_split('/\r\n|\r|\n/', $rawData);

        foreach ($lines as $line) {
            $line = trim($line);

            if ($line === '') {
                continue;
            }

            $parts = preg_split('/[\t,]/', $line);

            if (count($parts) < 2) {
                Log::warning('Invalid biometric attendance line.', [
                    'line' => $line,
                    'device_id' => $device->id,
                ]);

                continue;
            }

            $deviceUserId = trim($parts[0] ?? '');
            $punchTimeStr = trim($parts[1] ?? '');
            $verified = (int) ($parts[2] ?? 1);
            $status = (int) ($parts[3] ?? 0);
            $workCode = isset($parts[4]) ? (int) $parts[4] : null;

            if ($deviceUserId === '' || $punchTimeStr === '') {
                continue;
            }

            try {
                $punchTime = Carbon::parse($punchTimeStr);

                $registration = EmployeeBiometricRegistration::query()
                    ->where('tenant_id', $device->tenant_id)
                    ->where('biometric_device_id', $device->id)
                    ->where('device_user_id', $deviceUserId)
                    ->where('is_active', true)
                    ->first();

                $employeeId = $registration ? $registration->employee_id : null;

                $exists = BiometricLog::query()
                    ->where('tenant_id', $device->tenant_id)
                    ->where('biometric_device_id', $device->id)
                    ->where('device_user_id', $deviceUserId)
                    ->where('punch_time', $punchTime)
                    ->exists();

                if ($exists) {
                    continue;
                }

                BiometricLog::create([
                    'tenant_id' => $device->tenant_id,
                    'biometric_device_id' => $device->id,
                    'device_user_id' => $deviceUserId,
                    'employee_id' => $employeeId,
                    'punch_time' => $punchTime,
                    'punch_type' => $status,
                    'verification_type' => $this->getVerificationType($verified),
                    'work_code' => $workCode,
                    'is_synced' => false,
                ]);

            } catch (\Throwable $e) {
                Log::error('Biometric attendance processing failed.', [
                    'device_id' => $device->id,
                    'line' => $line,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        $device->update([
            'is_active' => true,
            'last_sync_at' => now(),
        ]);
    }

    public function processBiometricDataPush(BiometricDevice $device, array $data): void
    {
        Log::info('Biometric data received from device.', [
            'device_id' => $device->id,
            'serial_number' => $device->serial_number,
            'data' => $data,
        ]);

        $device->update([
            'last_sync_at' => now(),
        ]);
    }

    public function syncLogsToAttendance(): int
    {
        $unsyncedLogs = BiometricLog::query()
            ->where('is_synced', false)
            ->whereNotNull('employee_id')
            ->orderBy('tenant_id')
            ->orderBy('punch_time')
            ->get();

        if ($unsyncedLogs->isEmpty()) {
            return 0;
        }

        $groups = $unsyncedLogs->groupBy(function ($log) {
            return implode('|', [
                $log->tenant_id,
                $log->employee_id,
                $log->punch_time->toDateString(),
            ]);
        });

        $syncedCount = 0;

        foreach ($groups as $logs) {
            $firstLog = $logs->first();

            $tenantId = $firstLog->tenant_id;
            $employeeId = $firstLog->employee_id;
            $date = $firstLog->punch_time->toDateString();

            DB::transaction(function () use ($tenantId, $employeeId, $date, $logs, &$syncedCount) {
                $allLogs = BiometricLog::query()
                    ->where('tenant_id', $tenantId)
                    ->where('employee_id', $employeeId)
                    ->whereDate('punch_time', $date)
                    ->orderBy('punch_time')
                    ->lockForUpdate()
                    ->get();

                if ($allLogs->isEmpty()) {
                    return;
                }

                $checkIn = $allLogs->first();
                
                if ($allLogs->count() > 1) {
                    $checkOut = $allLogs->last();
                } else {
                    $checkOut = null;
                }

                $workedHours = 0.0;

                if ($checkOut !== null) {
                    $workedHours = round(
                        $checkIn->punch_time->diffInMinutes($checkOut->punch_time) / 60,
                        2
                    );
                }

                $attendanceStatus = $this->determineAttendanceStatus(
                    $workedHours,
                    $tenantId,
                    $date
                );

                Attendance::updateOrCreate(
                    [
                        'tenant_id' => $tenantId,
                        'employee_id' => $employeeId,
                        'attendance_date' => $date,
                    ],
                    [
                        'check_in_at' => $checkIn->punch_time,
                        'check_out_at' => $checkOut ? $checkOut->punch_time : null,
                        'worked_hours' => $workedHours,
                        'status' => $attendanceStatus,
                        'remarks' => 'Auto-synced from biometric device',
                        'updated_by' => null,
                    ]
                );

                foreach ($logs as $log) {
                    $log->update([
                        'is_synced' => true,
                    ]);

                    $syncedCount++;
                }
            });
        }

        return $syncedCount;
    }

    protected function determineAttendanceStatus(float $workedHours, string $tenantId, string $date): string
    {
        $dayName = strtolower(Carbon::parse($date)->format('l'));

        $workingHour = WorkingHour::query()
            ->where('tenant_id', $tenantId)
            ->where('day_of_week', $dayName)
            ->first();

        if (!$workingHour || !$workingHour->is_working_day) {
            return 'present';
        }

        $standardHours = (float) $workingHour->standardHours();

        if ($workedHours <= 0) {
            return 'absent';
        }

        if ($standardHours > 0 && $workedHours < ($standardHours / 2)) {
            return 'half_day';
        }

        return 'present';
    }

    protected function getVerificationType(int $verified): string
    {
        if ($verified === 1) {
            return 'fingerprint';
        }

        if ($verified === 15) {
            return 'face';
        }

        if ($verified === 4) {
            return 'card';
        }

        return 'other';
    }

    public function pullLogsFromDevice(BiometricDevice $device): int
    {
        if (!$device->is_active) {
            throw new \Exception('Biometric device is inactive.');
        }

        if ($device->device_type === 'hikvision') {
            return $this->pullFromHikvision($device);
        }

        if ($device->device_type === 'zkteco') {
            throw new \Exception('ZKTeco device must be configured in ADMS push mode.');
        }

        throw new \Exception('Unsupported biometric device type.');
    }

    protected function pullFromHikvision(BiometricDevice $device): int
    {
        throw new \Exception('Hikvision ISAPI integration is not configured yet.');
    }

    public function registerEmployeeToDevice(string $employeeId, string $deviceId, string $deviceUserId): void
    {
        $tenantId = auth()->user()->tenant_id;

        $device = BiometricDevice::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($deviceId);

        Employee::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($employeeId);

        $duplicate = EmployeeBiometricRegistration::query()
            ->where('tenant_id', $tenantId)
            ->where('biometric_device_id', $device->id)
            ->where('device_user_id', $deviceUserId)
            ->where('employee_id', '!=', $employeeId)
            ->where('is_active', true)
            ->exists();

        if ($duplicate) {
            throw new \Exception('This device user ID is already assigned to another employee.');
        }

        EmployeeBiometricRegistration::updateOrCreate(
            [
                'tenant_id' => $tenantId,
                'employee_id' => $employeeId,
                'biometric_device_id' => $device->id,
            ],
            [
                'device_user_id' => $deviceUserId,
                'is_active' => true,
            ]
        );
    }

    public function getDropdownData(): array
    {
        $tenantId = auth()->user()->tenant_id;

        $branches = Branch::query()
            ->where('tenant_id', $tenantId)
            ->active()
            ->select('id', 'branch_name')
            ->orderBy('branch_name')
            ->get()
            ->map(function ($branch) {
                return [
                    'value' => (string) $branch->id,
                    'label' => $branch->branch_name,
                ];
            })
            ->values();

        $employees = Employee::query()
            ->where('tenant_id', $tenantId)
            ->active()
            ->select('id', 'first_name', 'last_name', 'employee_code')
            ->orderBy('first_name')
            ->get()
            ->map(function ($employee) {
                return [
                    'value' => (string) $employee->id,
                    'label' => "{$employee->first_name} {$employee->last_name} ({$employee->employee_code})",
                ];
            })
            ->values();

        return [
            'branches' => $branches,
            'employees' => $employees,
        ];
    }
}