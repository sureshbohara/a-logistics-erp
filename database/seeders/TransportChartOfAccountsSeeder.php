<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\ChartOfAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TransportChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {

        $tenant = Tenant::where('code', 'ORG-001')->first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $tenantId = $tenant->id;

        $accounts = [
            ['EXP-TR-FUEL',        'Transport Fuel Expense',        'expense',   'operating_expense'],
            ['EXP-TR-TRANSPORT',   'Transport Expense',             'expense',   'operating_expense'],
            ['EXP-TR-CARRYING',    'Carrying / Labor Expense',      'expense',   'operating_expense'],
            ['EXP-TR-MAINTENANCE', 'Vehicle Maintenance Expense',   'expense',   'operating_expense'],
            ['EXP-TR-LABOR',       'Transport Labor Expense',       'expense',   'operating_expense'],
            ['REV-TR-TRANSPORT',   'Transport Revenue',             'revenue',   'income'],
            ['AST-AR',             'Accounts Receivable',           'asset',     'current_asset'],
            ['AST-CASH',           'Cash',                          'asset',     'current_asset'],
            ['AST-BANK',           'Bank',                          'asset',     'current_asset'],
            ['LIA-PAYABLE',        'Accounts Payable',              'liability', 'current_liability'],
            ['LIA-WAGES',          'Wages Payable',                 'liability', 'current_liability'],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($accounts as [$code, $name, $type, $group]) {
            $account = ChartOfAccount::firstOrCreate(
                ['tenant_id' => $tenantId, 'account_code' => $code],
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
        $this->command->info("✅ Transport COA seeded for tenant: {$tenant->code}");
        $this->command->info("   Created: {$created} | Skipped (already exist): {$skipped}");
    }
}