<?php

namespace App\Services\Transport;

use App\Models\Transport\CarryingAssignment;
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class CarryingAssignmentService extends BaseService
{
    protected array $filterable = ['carrying_operation_id', 'status', 'employee_id'];
    protected array $relations  = ['carryingOperation', 'employee', 'assignedBy'];

    protected function model(): string
    {
        return CarryingAssignment::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['assigned_by'] = Auth::id();
        return parent::create($data);
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ];
    }
}