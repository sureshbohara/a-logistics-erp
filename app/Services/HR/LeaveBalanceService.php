<?php

namespace App\Services\HR;

use App\Models\HR\LeaveBalance;
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class LeaveBalanceService extends BaseService
{
    protected array $filterable = ['employee_id', 'leave_type_id', 'year'];
    protected array $relations  = ['employee', 'leaveType'];
    protected string $defaultSort = 'year';

    protected function model(): string
    {
        return LeaveBalance::class;
    }

    public function create(array $data): LeaveBalance
    {
        return DB::transaction(function () use ($data) {
            $data['available'] = $this->calculateAvailable($data);
            $data['tenant_id'] = auth()->user()->tenant_id;
            $data['created_by'] = auth()->id();
            
            return LeaveBalance::create($data);
        });
    }

    public function update($model, array $data): LeaveBalance
    {
        return DB::transaction(function () use ($model, $data) {
            $data['available'] = $this->calculateAvailable($data);
            $data['updated_by'] = auth()->id();
            
            $model->update($data);
            return $model->fresh();
        });
    }

    protected function calculateAvailable(array $data): float
    {
        $allocated = (float)($data['allocated'] ?? 0);
        $carried = (float)($data['carried_forward'] ?? 0);
        $used = (float)($data['used'] ?? 0);
        $pending = (float)($data['pending'] ?? 0);

        return max(0, round(($allocated + $carried) - ($used + $pending), 2));
    }
}