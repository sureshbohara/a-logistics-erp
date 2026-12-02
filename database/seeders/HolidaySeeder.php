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
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $holidays = [
            ['New Year 2082', '2025-04-14', 'public'],
            ['Labour Day', '2025-05-01', 'public'],
            ['Republic Day', '2025-05-29', 'public'],
            ['Constitution Day', '2025-09-19', 'public'],
            ['Dashain (Ghatasthapana)', '2025-09-22', 'public'],
            ['Dashain (Vijaya Dashami)', '2025-10-02', 'public'],
            ['Tihar (Bhai Tika)', '2025-10-23', 'public'],
            ['Chhath', '2025-10-28', 'public'],
            ['Christmas', '2025-12-25', 'public'],
            ['Maha Shivaratri', '2026-02-15', 'public'],
            ['Holi', '2026-03-04', 'public'],
            ['Buddha Jayanti', '2026-05-12', 'public'],
        ];

        foreach ($holidays as [$name, $date, $type]) {
            $exists = Holiday::where('tenant_id', $tenant->id)
                ->whereDate('holiday_date', $date)
                ->where('holiday_name', $name)
                ->exists();

            if (!$exists) {
                Holiday::create([
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'holiday_date' => $date,
                    'holiday_name' => $name,
                    'holiday_type' => $type,
                    'is_paid' => true,
                ]);
            }
        }

        $this->command->info('✅ Holidays seeded! Total: ' . count($holidays));
    }
}