<?php

namespace Database\Seeders;

use App\Models\Shipment\Shipment;
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Customer;
use App\Models\Master\Location;
use App\Models\Jobs\Job;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class ShipmentSeeder extends Seeder
{
    public function run(): void
    {
        // ==========================================
        // 1. GET REQUIRED MASTER DATA
        // ==========================================

        $tenant = Tenant::first();

        $branch = Branch::first();

        $currency = Currency::where('code', 'NPR')->first();

        $customers = Customer::where('tenant_id', $tenant?->id)
            ->get();

        $locKtm = Location::where('location_code', 'KTM')->first();

        $locMum = Location::where('location_code', 'MUM')->first();

        // ==========================================
        // 2. VALIDATE REQUIRED DATA
        // ==========================================

        if (!$tenant) {
            $this->command->error('Tenant not found. Run TenantSeeder first.');
            return;
        }

        if (!$branch) {
            $this->command->error('Branch not found. Run BranchSeeder first.');
            return;
        }

        if (!$currency) {
            $this->command->error('NPR currency not found. Run CurrencySeeder first.');
            return;
        }

        if ($customers->isEmpty()) {
            $this->command->error('Customer not found. Run CustomerSeeder first.');
            return;
        }

        if (!$locKtm || !$locMum) {
            $this->command->error('KTM or MUM location not found. Run LocationSeeder first.');
            return;
        }

        // ==========================================
        // 3. SHIPMENT DATA
        // ==========================================

        $shipments = [
            [
                'number' => 'SHP-2024-001',
                'job_number' => 'JOB-2026-002',
                'mode' => 'land',
                'desc' => 'Electronics and spare parts consignment',
                'packages' => 150,
                'weight' => 4500.500,
                'volume' => 25.5,
                'status' => 'in_transit',
                'departure_days' => 5,
                'arrival_days' => 2,
            ],
            [
                'number' => 'SHP-2024-002',
                'job_number' => 'JOB-2026-003',
                'mode' => 'air',
                'desc' => 'Urgent medical supplies',
                'packages' => 12,
                'weight' => 120.000,
                'volume' => 2.5,
                'status' => 'arrived',
                'departure_days' => 10,
                'arrival_days' => -2,
            ],
        ];

        // ==========================================
        // 4. CREATE SHIPMENTS
        // ==========================================

        foreach ($shipments as $index => $shp) {

            // Find related job for current shipment
            $job = Job::where('job_number', $shp['job_number'])
                ->where('tenant_id', $tenant->id)
                ->first();

            if (!$job) {
                $this->command->warn(
                    "Skipping {$shp['number']} - Job {$shp['job_number']} not found."
                );
                continue;
            }

            // Select customer associated with the job
            $customer = Customer::where('id', $job->customer_id)
                ->where('tenant_id', $tenant->id)
                ->first();

            if (!$customer) {
                $this->command->warn(
                    "Skipping {$shp['number']} - Customer not found."
                );
                continue;
            }

            // ======================================
            // 5. CREATE OR FIND SHIPMENT
            // ======================================

            $shipment = Shipment::firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'shipment_number' => $shp['number'],
                ],
                [
                    'id' => Str::uuid(),

                    'branch_id' => $branch->id,

                    'job_id' => $job->id,

                    'shipment_mode' => $shp['mode'],

                    'customer_id' => $customer->id,

                    'shipper_name' => 'Global Tech Exports',

                    'shipper_contact' => '+91 9876543210',

                    'consignee_name' => $customer->company_name,

                    'consignee_contact' => '9841000000',

                    'origin_location_id' => $locMum->id,

                    'destination_location_id' => $locKtm->id,

                    'origin_location_name' => 'Mumbai, India',

                    'destination_location_name' => 'Kathmandu, Nepal',

                    'cargo_description' => $shp['desc'],

                    'total_packages' => $shp['packages'],

                    'gross_weight' => $shp['weight'],

                    'volume_cbm' => $shp['volume'],

                    'currency_id' => $currency->id,

                    'estimated_departure' => Carbon::now()
                        ->subDays($shp['departure_days']),

                    'estimated_arrival' => Carbon::now()
                        ->addDays($shp['arrival_days']),

                    'status' => $shp['status'],
                ]
            );

            $this->command->info(
                "Shipment Created: {$shipment->shipment_number}"
            );

            $this->command->info(
                "   Job: {$job->job_number}"
            );

            $this->command->info(
                "   Customer: {$customer->company_name}"
            );
        }

        // ==========================================
        // 6. COMPLETION MESSAGE
        // ==========================================

        $this->command->newLine();

        $this->command->info('Shipment seeding completed successfully!');

        $this->command->info(
            'Total Shipments: ' .
            Shipment::where('tenant_id', $tenant->id)->count()
        );
    }
}
