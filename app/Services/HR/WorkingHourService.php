<?php

namespace App\Services\HR;

use App\Models\HR\WorkingHour;
use App\Services\BaseService;

class WorkingHourService extends BaseService
{
    protected function model(): string
    {
        return WorkingHour::class;
    }


    public function getWeekSchedule(string $tenantId): array
    {
        WorkingHour::ensureForTenant($tenantId);

        $order = ['sunday', 'monday', 'tuesday', 'wednesday',
                  'thursday', 'friday', 'saturday'];

        $rows = WorkingHour::where('tenant_id', $tenantId)->get()
            ->keyBy('day_of_week');

        return collect($order)
            ->map(fn ($day) => $rows->get($day))
            ->filter()
            ->values()
            ->toArray();
    }

    public function update($model, array $data): WorkingHour
    {
        return parent::update($model, $data);
    }
}