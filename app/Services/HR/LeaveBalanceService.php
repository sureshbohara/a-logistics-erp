<?php

namespace App\Services\HR;

use App\Models\HR\{LeaveBalance, LeaveType};
use App\Models\Organization\Employee;
use App\Services\BaseService;

class LeaveBalanceService extends BaseService
{
    protected array $filterable = ['employee_id', 'leave_type_id', 'year'];
    protected array $relations  = ['employee', 'leaveType'];
    protected string $defaultSort = 'year';

    protected function model(): string
    {
        return LeaveBalance::class;
    }

    public function createWithAvailable(array $data): LeaveBalance
    {
        $data = $this->hydrateAvailable($data);
        return parent::create($data);
    }

    public function updateWithAvailable(LeaveBalance $balance, array $data): LeaveBalance
    {
        $data = $this->hydrateAvailable($data);
        return parent::update($balance, $data);
    }

    protected function hydrateAvailable(array $data): array
    {
        $allocated       = (float) ($data['allocated'] ?? 0);
        $carriedForward  = (float) ($data['carried_forward'] ?? 0);
        $used            = (float) ($data['used'] ?? 0);
        $pending         = (float) ($data['pending'] ?? 0);

        $data['available'] = max(0, $allocated + $carriedForward - $used - $pending);
        return $data;
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->orderBy('first_name')
                ->get(),
            'leaveTypes' => LeaveType::active()
                ->select('id', 'leave_code', 'leave_name')
                ->orderBy('leave_name')
                ->get(),
        ];
    }
}