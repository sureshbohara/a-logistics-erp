<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Transport\Driver;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DriversSeeder extends Seeder
{
    
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $tenantId = $tenant->id;

        $drivers = [
            [
                'driver_code' => 'DRV-001',
                'driver_name' => 'Ram Bahadur Thapa',
                'phone' => '9801001001',
                'alternate_phone' => '9811001001',
                'address' => 'Kathmandu, Nepal',
                'license_number' => 'NP-LIC-001-2022',
                'license_category' => 'Heavy',
                'license_issue_date' => '2022-01-15',
                'license_expiry' => '2027-01-14',
                'emergency_contact_name' => 'Sita Thapa',
                'emergency_contact' => '9802001001',
                'blood_group' => 'A+',
                'salary' => 35000,
                'employment_type' => 'full_time',
                'status' => 'active',
                'remarks' => 'Experienced heavy vehicle driver.',
            ],
            [
                'driver_code' => 'DRV-002',
                'driver_name' => 'Shyam Kumar Gurung',
                'phone' => '9801001002',
                'alternate_phone' => '9811001002',
                'address' => 'Pokhara, Nepal',
                'license_number' => 'NP-LIC-002-2021',
                'license_category' => 'Heavy',
                'license_issue_date' => '2021-03-10',
                'license_expiry' => '2027-03-09',
                'emergency_contact_name' => 'Maya Gurung',
                'emergency_contact' => '9802001002',
                'blood_group' => 'B+',
                'salary' => 32000,
                'employment_type' => 'full_time',
                'status' => 'active',
                'remarks' => 'Long distance transportation driver.',
            ],
            [
                'driver_code' => 'DRV-003',
                'driver_name' => 'Hari Prasad Karki',
                'phone' => '9801001003',
                'alternate_phone' => null,
                'address' => 'Lalitpur, Nepal',
                'license_number' => 'NP-LIC-003-2023',
                'license_category' => 'Light',
                'license_issue_date' => '2023-05-20',
                'license_expiry' => '2028-05-19',
                'emergency_contact_name' => 'Gita Karki',
                'emergency_contact' => '9802001003',
                'blood_group' => 'O+',
                'salary' => 25000,
                'employment_type' => 'full_time',
                'status' => 'active',
                'remarks' => 'Local pickup and delivery driver.',
            ],
            [
                'driver_code' => 'DRV-004',
                'driver_name' => 'Bikash Shrestha',
                'phone' => '9801001004',
                'alternate_phone' => '9811001004',
                'address' => 'Bhaktapur, Nepal',
                'license_number' => 'NP-LIC-004-2020',
                'license_category' => 'Heavy',
                'license_issue_date' => '2020-08-12',
                'license_expiry' => '2027-08-11',
                'emergency_contact_name' => 'Rita Shrestha',
                'emergency_contact' => '9802001004',
                'blood_group' => 'AB+',
                'salary' => 38000,
                'employment_type' => 'contract',
                'status' => 'active',
                'remarks' => 'Contract-based container vehicle driver.',
            ],
            [
                'driver_code' => 'DRV-005',
                'driver_name' => 'Deepak Bahadur Lama',
                'phone' => '9801001005',
                'alternate_phone' => null,
                'address' => 'Chitwan, Nepal',
                'license_number' => 'NP-LIC-005-2019',
                'license_category' => 'Heavy',
                'license_issue_date' => '2019-06-15',
                'license_expiry' => '2027-06-14',
                'emergency_contact_name' => 'Laxmi Lama',
                'emergency_contact' => '9802001005',
                'blood_group' => 'O-',
                'salary' => 30000,
                'employment_type' => 'trip_basis',
                'status' => 'active',
                'remarks' => 'Trip-based heavy vehicle driver.',
            ],
            [
                'driver_code' => 'DRV-006',
                'driver_name' => 'Suman Adhikari',
                'phone' => '9801001006',
                'alternate_phone' => null,
                'address' => 'Kathmandu, Nepal',
                'license_number' => 'NP-LIC-006-2021',
                'license_category' => 'Medium',
                'license_issue_date' => '2021-09-01',
                'license_expiry' => '2026-09-01',
                'emergency_contact_name' => 'Anita Adhikari',
                'emergency_contact' => '9802001006',
                'blood_group' => 'A-',
                'salary' => 28000,
                'employment_type' => 'part_time',
                'status' => 'suspended',
                'remarks' => 'Temporarily suspended pending license renewal.',
            ],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($drivers as $driverData) {
            $driver = Driver::firstOrCreate(
                [
                    'tenant_id' => $tenantId,
                    'driver_code' => $driverData['driver_code'],
                ],
                array_merge(
                    $driverData,
                    [
                        'id' => (string) Str::uuid(),
                        'tenant_id' => $tenantId,
                        'employee_id' => null,
                    ]
                )
            );

            $driver->wasRecentlyCreated
                ? $created++
                : $skipped++;
        }

        $this->command->info(
            "✅ Drivers seeded for tenant: {$tenant->code}"
        );

        $this->command->info(
            "   Created: {$created} | Skipped (already exist): {$skipped}"
        );
    }
}
