<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\HR\WorkingHour;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class WorkingHourSeeder extends Seeder
{
    public function run(): void
    {
        $tenants = Tenant::all();
        if ($tenants->isEmpty()) {
            $this->command->error('❌ No tenants found!');
            return;
        }

        $schedule = [
            'sunday'    => ['is_working_day' => false, 'start_time' => null, 'end_time' => null, 'is_half_day' => false],
            'monday'    => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00', 'is_half_day' => false],
            'tuesday'   => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00', 'is_half_day' => false],
            'wednesday' => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00', 'is_half_day' => false],
            'thursday'  => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00', 'is_half_day' => false],
            'friday'    => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00', 'is_half_day' => false],
            'saturday'  => ['is_working_day' => false, 'start_time' => null, 'end_time' => null, 'is_half_day' => false],
        ];

        foreach ($tenants as $tenant) {
            foreach ($schedule as $day => $config) {
                WorkingHour::firstOrCreate(
                    [
                        'tenant_id'   => $tenant->id,
                        'day_of_week' => $day,
                    ],
                    array_merge($config, [
                        'id' => (string) Str::uuid(),
                    ])
                );
            }
        }

        $this->command->info("✅ Working Hours seeded for {$tenants->count()} tenant(s).");
    }
}