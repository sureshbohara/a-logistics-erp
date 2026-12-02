<?php

namespace App\Services\HR;

use App\Models\HR\LeaveType;
use App\Services\BaseService;

class LeaveTypeService extends BaseService
{
    protected array $searchable = ['leave_code', 'leave_name'];
    protected array $filterable = ['is_active'];

    protected function model(): string
    {
        return LeaveType::class;
    }
}