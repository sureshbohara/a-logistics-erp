<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\HR\Holiday;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class HolidaySeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();
        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $year = now()->year;

        $holidays = [
            ['holiday_name' => 'New Year',            'holiday_date' => "{$year}-01-01", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Prithvi Jayanti',     'holiday_date' => "{$year}-01-11", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Martyrs Day',         'holiday_date' => "{$year}-01-30", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Women\'s Day',        'holiday_date' => "{$year}-03-08", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Nepali New Year',     'holiday_date' => "{$year}-04-14", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Labour Day',          'holiday_date' => "{$year}-05-01", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Republic Day',        'holiday_date' => "{$year}-05-29", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Constitution Day',    'holiday_date' => "{$year}-09-19", 'holiday_type' => 'public',   'is_paid' => true],
            ['holiday_name' => 'Dashain',             'holiday_date' => "{$year}-10-02", 'holiday_type' => 'festival', 'is_paid' => true],
            ['holiday_name' => 'Tihar',               'holiday_date' => "{$year}-11-01", 'holiday_type' => 'festival', 'is_paid' => true],
            ['holiday_name' => 'Chhath',              'holiday_date' => "{$year}-11-07", 'holiday_type' => 'festival', 'is_paid' => true],
            ['holiday_name' => 'Christmas',           'holiday_date' => "{$year}-12-25", 'holiday_type' => 'festival', 'is_paid' => true],
        ];

        $created = 0;

        foreach ($holidays as $holiday) {
            $record = Holiday::firstOrCreate(
                [
                    'tenant_id'    => $tenant->id,
                    'holiday_date' => $holiday['holiday_date'],
                    'holiday_name' => $holiday['holiday_name'],
                ],
                array_merge($holiday, [
                    'id'           => (string) Str::uuid(),
                    'tenant_id'    => $tenant->id,
                    'is_recurring' => true,
                ])
            );

            $record->wasRecentlyCreated && $created++;
        }

        $this->command->info("✅ Holidays seeded. Created: {$created}");
    }
}