<?php

namespace Database\Seeders;

use App\Models\Customs\{CustomsCase, CustomsItem};
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Customer;
use App\Models\Master\{Country, HsCode};
use App\Models\Shipment\Shipment;
use App\Models\Jobs\Job;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class CustomsCaseSeeder extends Seeder
{
    public function run(): void
    {
        // ==========================================
        // 1. GET REQUIRED MASTER DATA
        // ==========================================

        $tenant = Tenant::first();
        $branch = Branch::first();

        $customer = Customer::first();

        $country = Country::where('country_code', 'NP')->first();

        $currency = Currency::where('code', 'NPR')->first();

        // Get existing job created by JobSeeder
        $job = Job::where('job_number', 'JOB-2026-003')
            ->where('tenant_id', $tenant?->id)
            ->first();

        // Get shipment if available
        $shipment = Shipment::first();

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

        if (!$customer) {
            $this->command->error('Customer not found. Run CustomerSeeder first.');
            return;
        }

        if (!$country) {
            $this->command->error('Nepal country not found. Run CountrySeeder first.');
            return;
        }

        if (!$currency) {
            $this->command->error('NPR currency not found. Run CurrencySeeder first.');
            return;
        }

        if (!$job) {
            $this->command->error(
                'Job JOB-2026-003 not found. Run JobSeeder first.'
            );
            return;
        }

        // ==========================================
        // 3. CUSTOMS CASE DATA
        // ==========================================

        $cases = [
            [
                'number' => 'CC-2024-001',
                'type' => 'import',
                'office' => 'Birgunj Customs Office',
                'status' => 'duty_paid',
                'job_id' => $job->id,
                'shipment_id' => $shipment?->id,

                'arrival_date' => Carbon::now()->subDays(10),
                'declaration_date' => Carbon::now()->subDays(8),

                'items' => [
                    [
                        'description' => 'Laptop Computers',
                        'hs_code' => '8471.30',
                        'quantity' => 50,
                        'unit' => 'pcs',
                        'unit_value' => 120000,
                    ],
                    [
                        'description' => 'Printer Paper',
                        'hs_code' => '4802.56',
                        'quantity' => 100,
                        'unit' => 'box',
                        'unit_value' => 600,
                    ],
                ],
            ],
        ];

        // ==========================================
        // 4. CREATE CUSTOMS CASES
        // ==========================================

        foreach ($cases as $c) {

            $case = CustomsCase::firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'case_number' => $c['number'],
                ],
                [
                    'id' => Str::uuid(),

                    'branch_id' => $branch->id,

                    // Required job relationship
                    'job_id' => $c['job_id'],

                    'shipment_id' => $c['shipment_id'],

                    'customer_id' => $customer->id,

                    'declaration_type' => $c['type'],

                    'customs_office' => $c['office'],

                    'country_id' => $country->id,

                    'arrival_date' => $c['arrival_date'],

                    'declaration_date' => $c['declaration_date'],

                    'status' => $c['status'],
                ]
            );

            $this->command->info(
                "Customs Case: {$case->case_number}"
            );

            // ==========================================
            // 5. CREATE CUSTOMS ITEMS
            // ==========================================

            foreach ($c['items'] as $idx => $item) {

                $quantity = $item['quantity'];
                $unitValue = $item['unit_value'];

                CustomsItem::firstOrCreate(
                    [
                        'tenant_id' => $tenant->id,
                        'customs_case_id' => $case->id,
                        'item_sequence' => $idx + 1,
                    ],
                    [
                        'id' => Str::uuid(),

                        'item_description' => $item['description'],

                        'hs_code' => $item['hs_code'],

                        'quantity' => $quantity,

                        'unit' => $item['unit'],

                        'unit_value' => $unitValue,

                        'total_value' => $quantity * $unitValue,

                        'currency_id' => $currency->id,
                    ]
                );
            }
        }

        // ==========================================
        // 6. COMPLETION MESSAGE
        // ==========================================

        $this->command->newLine();

        $this->command->info(
            'Customs Cases seeded successfully!'
        );

        $this->command->info(
            'Linked Job: ' . $job->job_number
        );

        $this->command->info(
            'Customs Items: ' .
            CustomsItem::where('tenant_id', $tenant->id)->count()
        );
    }
}
