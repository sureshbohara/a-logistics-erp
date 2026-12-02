<?php

namespace App\Services\CRM;

use App\Models\CRM\FollowUp;
use App\Models\Organization\Employee;
use App\Services\BaseService;

class FollowUpService extends BaseService
{
    
    protected array $searchable = ['notes', 'outcome'];
    protected array $filterable = ['status', 'employee_id', 'follow_up_type', 'lead_id', 'customer_id'];
    protected array $relations  = ['lead', 'customer', 'employee'];
    protected string $defaultSort = 'scheduled_at';

    protected function model(): string
    {
        return FollowUp::class;
    }

    public function complete(FollowUp $followUp): FollowUp
    {
        $followUp->update([
            'status'       => 'completed',
            'completed_at' => now(),
        ]);
        return $followUp->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ];
    }
}