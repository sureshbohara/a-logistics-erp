<?php

namespace Database\Seeders;

use App\Models\Jobs\{Job, JobAssignment, JobService, JobCost, JobRevenue};
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Employee, Department};
use App\Models\CRM\Customer;
use App\Models\Master\Currency;
use App\Models\Organization\Country;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class JobSeeder extends Seeder
{
    public function run(): void
    {

        $tenant = Tenant::first();
        $user = User::first();
        $branch = Branch::first();
        $currency = Currency::where('code', 'NPR')->first() ?: Currency::first();
        $usd = Currency::where('code', 'USD')->first();
        
        $employees = Employee::limit(5)->get();
        $customers = Customer::limit(8)->get();
        $departments = Department::limit(3)->get();
        
   
        $nepal = Country::where('country_name', 'like', '%Nepal%')->first();
        $india = Country::where('country_name', 'like', '%India%')->first();
        $uae = Country::where('country_name', 'like', '%Emirates%')->first();
        $china = Country::where('country_name', 'like', '%China%')->first();
        $singapore = Country::where('country_name', 'like', '%Singapore%')->first();

        if (!$tenant || !$user || !$branch || !$currency) {
            $this->command->error('❌ Required master data not found! Run TenantSeeder, BranchSeeder, CurrencySeeder first.');
            return;
        }

      
        $jobsData = [
            [
                'job_number' => 'JOB-2026-001',
                'service_type' => 'Air Freight',
                'job_title' => 'Garment Shipment to Dubai',
                'description' => 'Export of 500 cartons of readymade garments from Kathmandu to Dubai via air cargo.',
                'origin_country_id' => $nepal?->id,
                'destination_country_id' => $uae?->id,
                'origin_address' => 'Balaju Industrial Area, Kathmandu',
                'destination_address' => 'Deira, Dubai, UAE',
                'shipment_mode' => 'air',
                'priority' => 'high',
                'status' => 'in_progress',
                'estimated_revenue' => 450000,
                'estimated_cost' => 320000,
                'job_date' => now()->subDays(5),
                'expected_completion_date' => now()->addDays(10),
                'remarks' => 'VIP client - priority handling required',
            ],
            [
                'job_number' => 'JOB-2026-002',
                'service_type' => 'Sea Freight',
                'job_title' => 'Electronic Goods Import from China',
                'description' => 'Import of 2x40ft containers of electronic components from Shenzhen to Birgunj.',
                'origin_country_id' => $china?->id,
                'destination_country_id' => $nepal?->id,
                'origin_address' => 'Shenzhen Port, Guangdong, China',
                'destination_address' => 'Birgunj Dry Port, Nepal',
                'shipment_mode' => 'sea',
                'priority' => 'medium',
                'status' => 'open',
                'estimated_revenue' => 180000,
                'estimated_cost' => 120000,
                'job_date' => now()->subDays(10),
                'expected_completion_date' => now()->addDays(25),
                'remarks' => 'LCL shipment - consolidate with other orders',
            ],
            [
                'job_number' => 'JOB-2026-003',
                'service_type' => 'Customs Clearance',
                'job_title' => 'Customs Clearance for Pharma Import',
                'description' => 'Complete customs clearance service for pharmaceutical products import from India.',
                'origin_country_id' => $india?->id,
                'destination_country_id' => $nepal?->id,
                'origin_address' => 'Raxaul Border, India',
                'destination_address' => 'Birgunj, Nepal',
                'shipment_mode' => 'land',
                'priority' => 'urgent',
                'status' => 'in_progress',
                'estimated_revenue' => 85000,
                'estimated_cost' => 45000,
                'job_date' => now()->subDays(2),
                'expected_completion_date' => now()->addDays(3),
                'remarks' => 'Urgent - medicine shipment for hospital',
            ],
            [
                'job_number' => 'JOB-2026-004',
                'service_type' => 'Warehousing',
                'job_title' => 'Warehouse Storage for FMCG Products',
                'description' => '30-day storage and distribution service for FMCG products in Kathmandu warehouse.',
                'origin_country_id' => $nepal?->id,
                'destination_country_id' => $nepal?->id,
                'origin_address' => 'Balaju Warehouse, Kathmandu',
                'destination_address' => 'Multiple delivery points in Kathmandu Valley',
                'shipment_mode' => 'land',
                'priority' => 'medium',
                'status' => 'completed',
                'estimated_revenue' => 120000,
                'estimated_cost' => 75000,
                'job_date' => now()->subDays(35),
                'expected_completion_date' => now()->subDays(5),
                'actual_completion_date' => now()->subDays(4),
                'remarks' => 'Successfully completed - client satisfied',
            ],
            [
                'job_number' => 'JOB-2026-005',
                'service_type' => 'Multimodal Transport',
                'job_title' => 'Handicraft Export to Singapore',
                'description' => 'Multimodal shipment of Nepali handicraft items via land to Kolkata then sea to Singapore.',
                'origin_country_id' => $nepal?->id,
                'destination_country_id' => $singapore?->id,
                'origin_address' => 'Patan Industrial Estate, Lalitpur',
                'destination_address' => 'Jurong Port, Singapore',
                'shipment_mode' => 'multimodal',
                'priority' => 'medium',
                'status' => 'open',
                'estimated_revenue' => 250000,
                'estimated_cost' => 165000,
                'job_date' => now()->subDays(1),
                'expected_completion_date' => now()->addDays(30),
                'remarks' => 'Fragile items - special packaging required',
            ],
            [
                'job_number' => 'JOB-2026-006',
                'service_type' => 'Air Freight',
                'job_title' => 'Document Courier to Dubai',
                'description' => 'Express document courier service for legal documents.',
                'origin_country_id' => $nepal?->id,
                'destination_country_id' => $uae?->id,
                'origin_address' => 'Thamel, Kathmandu',
                'destination_address' => 'Business Bay, Dubai',
                'shipment_mode' => 'air',
                'priority' => 'urgent',
                'status' => 'draft',
                'estimated_revenue' => 15000,
                'estimated_cost' => 8000,
                'job_date' => now(),
                'expected_completion_date' => now()->addDays(2),
                'remarks' => 'Awaiting customer confirmation',
            ],
            [
                'job_number' => 'JOB-2026-007',
                'service_type' => 'Sea Freight',
                'job_title' => 'Rice Export to India',
                'description' => 'Bulk export of 50 tons of Basmati rice to Mumbai via sea route.',
                'origin_country_id' => $nepal?->id,
                'destination_country_id' => $india?->id,
                'origin_address' => 'Birgunj Dry Port',
                'destination_address' => 'JNPT Port, Mumbai, India',
                'shipment_mode' => 'sea',
                'priority' => 'low',
                'status' => 'pending_approval',
                'estimated_revenue' => 380000,
                'estimated_cost' => 280000,
                'job_date' => now()->subDays(3),
                'expected_completion_date' => now()->addDays(20),
                'remarks' => 'Pending approval from finance department',
            ],
        ];

        $createdCount = 0;
        $skippedCount = 0;

        foreach ($jobsData as $index => $jobData) {

            $customer = $customers[$index % $customers->count()] ?? null;
            $assignedEmployee = $employees[$index % $employees->count()] ?? null;
            $salesPerson = $employees[($index + 1) % $employees->count()] ?? null;

            if (!$customer) {
                $this->command->warn("⚠️  Skipping {$jobData['job_number']} - No customer available");
                $skippedCount++;
                continue;
            }


            $job = Job::firstOrCreate(
                ['job_number' => $jobData['job_number'], 'tenant_id' => $tenant->id],
                array_merge($jobData, [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'branch_id' => $branch->id,
                    'customer_id' => $customer->id,
                    'assigned_employee_id' => $assignedEmployee?->id,
                    'sales_person_id' => $salesPerson?->id,
                    'currency_id' => $currency->id,
                    'created_by' => $user->id,
                    'updated_by' => $user->id,
                ])
            );

            $this->command->info("✅ Job Created: {$job->job_number} - {$job->job_title}");
            $createdCount++;

   
            $this->createJobServices($job, $tenant, $user, $currency, $departments);

     
            if (in_array($job->status, ['completed', 'in_progress'])) {
                $this->createJobCosts($job, $tenant, $user, $currency);
            }


            if ($job->status === 'completed') {
                $this->createJobRevenues($job, $tenant, $user, $currency);
            }


            if ($assignedEmployee && $departments->isNotEmpty()) {
                $this->createJobAssignment($job, $tenant, $user, $assignedEmployee, $departments->first());
            }
        }

        $this->command->newLine();
        $this->command->info("🎉 Job seeding completed!");
        $this->command->info("   ├─ Created: {$createdCount} jobs");
        if ($skippedCount > 0) {
            $this->command->warn("   └─ Skipped: {$skippedCount} jobs (missing dependencies)");
        }
    }

        private function createJobServices(Job $job, Tenant $tenant, User $user, Currency $currency, $departments): void
        {
            $serviceTypes = [
                ['service_name' => 'Freight Charges', 'service_code' => 'FREIGHT', 'estimated_cost' => 50000, 'selling_price' => 75000],
                ['service_name' => 'Customs Clearance', 'service_code' => 'CUSTOMS', 'estimated_cost' => 15000, 'selling_price' => 25000],
                ['service_name' => 'Documentation', 'service_code' => 'DOC', 'estimated_cost' => 3000, 'selling_price' => 5000],
                ['service_name' => 'Warehousing', 'service_code' => 'WARE', 'estimated_cost' => 10000, 'selling_price' => 18000],
            ];

            foreach (array_slice($serviceTypes, 0, rand(2, 3)) as $service) {
                $department = $departments->random();

                JobService::firstOrCreate(
                    [
                        'job_id' => $job->id,
                        'service_code' => $service['service_code'],
                    ],
                    [
                        'id' => Str::uuid(),
                        'tenant_id' => $tenant->id,
                        'department_id' => $department->id,
                        'currency_id' => $currency->id,
                        'service_name' => $service['service_name'], 
                        'estimated_cost' => $service['estimated_cost'],
                        'actual_cost' => $job->status === 'completed' ? $service['estimated_cost'] : 0,
                        'selling_price' => $service['selling_price'],
                        'status' => $job->status === 'completed' ? 'completed' : 'pending',
                        'created_by' => $user->id,
                        'updated_by' => $user->id,
                    ]
                );
            }
        }


    private function createJobCosts(Job $job, Tenant $tenant, User $user, Currency $currency): void
    {
        $costs = [
            ['cost_category' => 'Transportation', 'description' => 'Freight charges paid to carrier', 'amount' => 45000],
            ['cost_category' => 'Customs Duty', 'description' => 'Import duty paid at customs', 'amount' => 25000],
            ['cost_category' => 'Handling', 'description' => 'Warehouse handling charges', 'amount' => 8000],
        ];

        foreach ($costs as $cost) {
            JobCost::firstOrCreate(
                [
                    'job_id' => $job->id,
                    'cost_category' => $cost['cost_category'],
                ],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'source_module' => 'Job',
                    'description' => $cost['description'],
                    'amount' => $cost['amount'],
                    'currency_id' => $currency->id,
                    'exchange_rate' => 1,
                    'base_amount' => $cost['amount'],
                    'transaction_date' => $job->job_date,
                    'status' => 'posted',
                    'created_by' => $user->id,
                    'updated_by' => $user->id,
                ]
            );
        }
    }


    private function createJobRevenues(Job $job, Tenant $tenant, User $user, Currency $currency): void
    {
        JobRevenue::firstOrCreate(
            ['job_id' => $job->id, 'revenue_type' => 'Service Revenue'],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'source_record_type' => Invoice::class ?? null,
                'description' => 'Revenue from logistics services',
                'amount' => $job->estimated_revenue,
                'currency_id' => $currency->id,
                'exchange_rate' => 1,
                'base_amount' => $job->estimated_revenue,
                'transaction_date' => $job->actual_completion_date ?? $job->expected_completion_date,
                'status' => 'posted',
                'created_by' => $user->id,
                'updated_by' => $user->id,
            ]
        );
    }

    private function createJobAssignment(Job $job, Tenant $tenant, User $user, Employee $employee, Department $department): void
    {
        JobAssignment::firstOrCreate(
            ['job_id' => $job->id, 'employee_id' => $employee->id],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'department_id' => $department->id,
                'assigned_by' => $user->id,
                'assignment_type' => 'primary',
                'assigned_at' => $job->job_date,
                'due_date' => $job->expected_completion_date,
                'completed_at' => $job->status === 'completed' ? $job->actual_completion_date : null,
                'status' => match($job->status) {
                    'completed' => 'completed',
                    'closed' => 'completed',
                    'cancelled' => 'cancelled',
                    default => 'in_progress',
                },
                'created_by' => $user->id,
                'updated_by' => $user->id,
            ]
        );
    }
}