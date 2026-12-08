<?php

namespace Database\Seeders;

use App\Models\Transport\Driver;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class DriversSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Please run TenantSeeder first!');
            return;
        }

        $drivers = [
            ['DRV-001', 'Ram Bahadur Thapa', '9841000001', 'BA 01 A 1234', 'Heavy'],
            ['DRV-002', 'Shyam Kumar Rai', '9841000002', 'BA 01 A 5678', 'Heavy'],
            ['DRV-003', 'Hari Prasad Sharma', '9841000003', 'BA 01 A 9012', 'Medium'],
            ['DRV-004', 'Sita Devi Gurung', '9841000004', 'BA 01 A 3456', 'Light'],
            ['DRV-005', 'Krishna Bahadur Magar', '9841000005', 'BA 01 A 7890', 'Heavy'],
        ];

        foreach ($drivers as [$code, $name, $phone, $license, $category]) {
            Driver::updateOrCreate(
                ['driver_code' => $code],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'driver_name' => $name,
                    'phone' => $phone,
                    'address' => 'Kathmandu, Nepal',
                    'license_number' => $license,
                    'license_category' => $category,
                    'license_issue_date' => Carbon::now()->subYears(5),
                    'license_expiry' => Carbon::now()->addYears(5),
                    'employment_type' => 'full_time',
                    'salary' => 35000.00,
                    'status' => 'active',
                ]
            );
        }

        $this->command->info('✅ Drivers seeded! Total: ' . count($drivers));
    }
}