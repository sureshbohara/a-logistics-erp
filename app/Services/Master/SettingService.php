<?php

namespace App\Services\Master;

use App\Models\Master\Setting;
use App\Services\BaseService;

class SettingService extends BaseService
{
    protected array $filterable = ['group', 'is_public'];

    protected function model(): string
    {
        return Setting::class;
    }

  
    public function getGrouped(): array
    {
        return Setting::query()
            ->orderBy('group')
            ->orderBy('key')
            ->get()
            ->groupBy('group')
            ->toArray();
    }

    public function bulkUpdate(array $settings): void
    {
        $tenantId = auth()->user()->tenant_id;

        foreach ($settings as $group => $items) {
            foreach ($items as $key => $value) {
                Setting::updateOrCreate(
                    [
                        'tenant_id' => $tenantId,
                        'group'     => $group,
                        'key'       => $key,
                    ],
                    [
                        'value' => is_array($value) ? json_encode($value) : (string) $value,
                    ]
                );
            }
        }
    }
}