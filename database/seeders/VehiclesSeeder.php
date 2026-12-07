<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Transport\Vehicle;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VehiclesSeeder extends Seeder
{
   
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $tenantId = $tenant->id;

        $branches = $tenant->branches()->get();

        if ($branches->isEmpty()) {
            $this->command->error('❌ Run BranchSeeder first!');
            return;
        }

        $vehicles = [
            [
                'vehicle_number' => 'BA-1-KHA-1234',
                'vehicle_type' => 'Truck',
                'vehicle_category' => 'Heavy Vehicle',
                'brand' => 'Tata',
                'model' => 'LPT 1618',
                'manufacture_year' => 2022,
                'chassis_number' => 'TATA-CH-2022-001',
                'engine_number' => 'TATA-EN-2022-001',
                'capacity_kg' => 16000,
                'capacity_cbm' => 35.000,
                'registration_date' => '2022-03-15',
                'registration_expiry' => '2027-03-14',
                'insurance_expiry' => '2027-03-14',
                'fitness_certificate_expiry' => '2027-03-14',
                'ownership_type' => 'owned',
                'owner_name' => null,
                'owner_contact' => null,
                'status' => 'active',
                'remarks' => 'Heavy cargo transportation truck.',
            ],
            [
                'vehicle_number' => 'BA-2-KHA-5678',
                'vehicle_type' => 'Truck',
                'vehicle_category' => 'Medium Vehicle',
                'brand' => 'Ashok Leyland',
                'model' => 'Ecomet 1215',
                'manufacture_year' => 2021,
                'chassis_number' => 'AL-CH-2021-002',
                'engine_number' => 'AL-EN-2021-002',
                'capacity_kg' => 12000,
                'capacity_cbm' => 28.000,
                'registration_date' => '2021-06-10',
                'registration_expiry' => '2027-06-09',
                'insurance_expiry' => '2027-06-09',
                'fitness_certificate_expiry' => '2027-06-09',
                'ownership_type' => 'owned',
                'owner_name' => null,
                'owner_contact' => null,
                'status' => 'active',
                'remarks' => 'Medium capacity delivery truck.',
            ],
            [
                'vehicle_number' => 'BA-3-CHA-9012',
                'vehicle_type' => 'Pickup',
                'vehicle_category' => 'Light Vehicle',
                'brand' => 'Mahindra',
                'model' => 'Bolero Pickup',
                'manufacture_year' => 2023,
                'chassis_number' => 'MH-CH-2023-003',
                'engine_number' => 'MH-EN-2023-003',
                'capacity_kg' => 1700,
                'capacity_cbm' => 8.500,
                'registration_date' => '2023-01-20',
                'registration_expiry' => '2028-01-19',
                'insurance_expiry' => '2027-01-19',
                'fitness_certificate_expiry' => '2028-01-19',
                'ownership_type' => 'owned',
                'owner_name' => null,
                'owner_contact' => null,
                'status' => 'active',
                'remarks' => 'Local pickup and delivery vehicle.',
            ],
            [
                'vehicle_number' => 'BA-4-KHA-3456',
                'vehicle_type' => 'Container',
                'vehicle_category' => 'Heavy Vehicle',
                'brand' => 'Eicher',
                'model' => 'Pro 6048',
                'manufacture_year' => 2020,
                'chassis_number' => 'EC-CH-2020-004',
                'engine_number' => 'EC-EN-2020-004',
                'capacity_kg' => 25000,
                'capacity_cbm' => 55.000,
                'registration_date' => '2020-08-12',
                'registration_expiry' => '2027-08-11',
                'insurance_expiry' => '2027-08-11',
                'fitness_certificate_expiry' => '2027-08-11',
                'ownership_type' => 'leased',
                'owner_name' => 'Himalayan Leasing Pvt. Ltd.',
                'owner_contact' => '9801000001',
                'status' => 'active',
                'remarks' => 'Container vehicle under leasing agreement.',
            ],
            [
                'vehicle_number' => 'BA-5-KHA-7890',
                'vehicle_type' => 'Truck',
                'vehicle_category' => 'Heavy Vehicle',
                'brand' => 'BharatBenz',
                'model' => '3123R',
                'manufacture_year' => 2019,
                'chassis_number' => 'BB-CH-2019-005',
                'engine_number' => 'BB-EN-2019-005',
                'capacity_kg' => 31000,
                'capacity_cbm' => 60.000,
                'registration_date' => '2019-05-18',
                'registration_expiry' => '2027-05-17',
                'insurance_expiry' => '2027-05-17',
                'fitness_certificate_expiry' => '2027-05-17',
                'ownership_type' => 'rented',
                'owner_name' => 'Everest Transport Services',
                'owner_contact' => '9801000002',
                'status' => 'maintenance',
                'remarks' => 'Currently undergoing scheduled maintenance.',
            ],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($vehicles as $index => $vehicleData) {
            $branch = $branches[$index % $branches->count()];

            $vehicle = Vehicle::firstOrCreate(
                [
                    'tenant_id' => $tenantId,
                    'vehicle_number' => $vehicleData['vehicle_number'],
                ],
                array_merge(
                    $vehicleData,
                    [
                        'id' => (string) Str::uuid(),
                        'tenant_id' => $tenantId,
                        'branch_id' => $branch->id,
                    ]
                )
            );

            $vehicle->wasRecentlyCreated
                ? $created++
                : $skipped++;
        }

        $this->command->info(
            "✅ Vehicles seeded for tenant: {$tenant->code}"
        );

        $this->command->info(
            "   Created: {$created} | Skipped (already exist): {$skipped}"
        );
    }
}
