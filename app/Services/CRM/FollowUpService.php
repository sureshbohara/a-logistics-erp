<?php

namespace App\Services\CRM;

use App\Models\CRM\FollowUp;
use App\Models\Organization\Employee;
use App\Services\BaseService;

/**
 * Class FollowUpService
 *
 * Business logic for follow-up activities.
 *
 * @package App\Services\CRM
 */
class FollowUpService extends BaseService
{
    /**
     * The attributes that are searchable.
     *
     * @var array<int, string>
     */
    protected array $searchable = [
        'notes',
        'outcome',
    ];

    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'status',
        'employee_id',
        'follow_up_type',
        'lead_id',
        'customer_id',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'lead',
        'customer',
        'employee',
    ];

    /**
     * The default sort column.
     *
     * @var string
     */
    protected string $defaultSort = 'scheduled_at';

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return FollowUp::class;
    }

    /**
     * Mark a follow-up as completed.
     *
     * @param  FollowUp $followUp
     * @return FollowUp
     */
    public function complete(FollowUp $followUp): FollowUp
    {
        $followUp->update([
            'status'       => 'completed',
            'completed_at' => now(),
        ]);

        return $followUp->refresh();
    }

    /**
     * Get dropdown data for follow-up forms.
     *
     * @return array<string, mixed>
     */
    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn($e) => [
                    'value' => (string) $e->id,
                    'label' => "{$e->first_name} {$e->last_name}",
                ])
                ->values(),
        ];
    }
}