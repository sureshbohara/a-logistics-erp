<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\AccountingPeriod; 
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AccountingPeriodSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

     
        $periods = [
            ['period_name' => 'FY 2080/81 - Shrawan', 'start' => '2023-07-17', 'end' => '2023-08-16', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Bhadra', 'start' => '2023-08-17', 'end' => '2023-09-16', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Ashwin', 'start' => '2023-09-17', 'end' => '2023-10-16', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Kartik', 'start' => '2023-10-17', 'end' => '2023-11-16', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Mangsir', 'start' => '2023-11-17', 'end' => '2023-12-16', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Poush', 'start' => '2023-12-17', 'end' => '2024-01-14', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Magh', 'start' => '2024-01-15', 'end' => '2024-02-12', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Falgun', 'start' => '2024-02-13', 'end' => '2024-03-13', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Chaitra', 'start' => '2024-03-14', 'end' => '2024-04-13', 'status' => 'closed'],
            ['period_name' => 'FY 2080/81 - Baisakh', 'start' => '2024-04-14', 'end' => '2024-05-13', 'status' => 'open'],
            ['period_name' => 'FY 2080/81 - Jestha', 'start' => '2024-05-14', 'end' => '2024-06-14', 'status' => 'open'],
            ['period_name' => 'FY 2080/81 - Ashad', 'start' => '2024-06-15', 'end' => '2024-07-16', 'status' => 'open'],
        ];

        foreach ($periods as $period) {
            AccountingPeriod::firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'start_date' => $period['start'],
                    'end_date' => $period['end'],
                ],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'period_name' => $period['period_name'],
                    'status' => $period['status'],
                ]
            );
        }

        $this->command->info('✅ Accounting Periods seeded successfully! Total: ' . count($periods));
    }
}