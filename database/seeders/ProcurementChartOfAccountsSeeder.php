<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\ChartOfAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProcurementChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first(); 

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $accounts = [
            ['AST-INV',        'Inventory Asset',              'asset',     'current_asset'],
            ['EXP-GEN',        'General Expense',              'expense',   'operating_expense'],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($accounts as [$code, $name, $type, $group]) {
            $account = ChartOfAccount::firstOrCreate(
                ['tenant_id' => $tenant->id, 'account_code' => $code],
                [
                    'id'           => (string) Str::uuid(),
                    'account_name' => $name,
                    'account_type' => $type,
                    'account_group'=> $group,
                    'is_group'     => false,
                    'is_active'    => true,
                ]
            );

            $account->wasRecentlyCreated ? $created++ : $skipped++;
        }
        
        $this->command->info("✅ Procurement COA seeded for tenant: {$tenant->code}");
        $this->command->info("   Created: {$created} | Skipped (already exist): {$skipped}");
    }
}