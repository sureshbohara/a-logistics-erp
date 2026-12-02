<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\ChartOfAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ChartOfAccountSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $accounts = [
            // Assets
            ['account_code' => '1000', 'account_name' => 'Current Assets', 'account_type' => 'asset', 'parent_code' => null],
            ['account_code' => '1100', 'account_name' => 'Cash', 'account_type' => 'asset', 'parent_code' => '1000'],
            ['account_code' => '1200', 'account_name' => 'Accounts Receivable', 'account_type' => 'asset', 'parent_code' => '1000'],
            ['account_code' => '1300', 'account_name' => 'Inventory', 'account_type' => 'asset', 'parent_code' => '1000'],
            ['account_code' => '1500', 'account_name' => 'Fixed Assets', 'account_type' => 'asset', 'parent_code' => null],

            // Liabilities
            ['account_code' => '2000', 'account_name' => 'Current Liabilities', 'account_type' => 'liability', 'parent_code' => null],
            ['account_code' => '2100', 'account_name' => 'Accounts Payable', 'account_type' => 'liability', 'parent_code' => '2000'],
            ['account_code' => '2200', 'account_name' => 'VAT Payable', 'account_type' => 'liability', 'parent_code' => '2000'],
            ['account_code' => '2500', 'account_name' => 'Long Term Liabilities', 'account_type' => 'liability', 'parent_code' => null],

            // Equity
            ['account_code' => '3000', 'account_name' => 'Owner Equity', 'account_type' => 'equity', 'parent_code' => null],

            // Revenue
            ['account_code' => '4000', 'account_name' => 'Sales Revenue', 'account_type' => 'revenue', 'parent_code' => null],
            ['account_code' => '4100', 'account_name' => 'Service Revenue', 'account_type' => 'revenue', 'parent_code' => null],
            ['account_code' => '4200', 'account_name' => 'Freight Revenue', 'account_type' => 'revenue', 'parent_code' => null],

            // Expenses
            ['account_code' => '5000', 'account_name' => 'Cost of Goods Sold', 'account_type' => 'expense', 'parent_code' => null],
            ['account_code' => '5100', 'account_name' => 'Freight Cost', 'account_type' => 'expense', 'parent_code' => '5000'],
            ['account_code' => '5200', 'account_name' => 'Customs Duty', 'account_type' => 'expense', 'parent_code' => '5000'],
            ['account_code' => '5300', 'account_name' => 'Transport Cost', 'account_type' => 'expense', 'parent_code' => '5000'],
            ['account_code' => '6000', 'account_name' => 'Operating Expenses', 'account_type' => 'expense', 'parent_code' => null],
            ['account_code' => '6100', 'account_name' => 'Salaries', 'account_type' => 'expense', 'parent_code' => '6000'],
            ['account_code' => '6200', 'account_name' => 'Rent', 'account_type' => 'expense', 'parent_code' => '6000'],
        ];

        $createdAccounts = [];
        
        foreach ($accounts as $acc) {
            $parentId = null;
            if ($acc['parent_code']) {
                $parentId = $createdAccounts[$acc['parent_code']] ?? null;
            }

            $account = ChartOfAccount::firstOrCreate(
                ['tenant_id' => $tenant->id, 'account_code' => $acc['account_code']],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'account_code' => $acc['account_code'],
                    'account_name' => $acc['account_name'],
                    'account_type' => strtolower($acc['account_type']),
                    'parent_id' => $parentId, 
                    'is_group' => $parentId === null,
                    'is_active' => true,
                    'description' => $acc['account_name'] . ' Account',
                ]
            );

            $createdAccounts[$acc['account_code']] = $account->id;
        }

        $this->command->info('✅ Chart of Accounts seeded! Total: ' . count($accounts));
    }
}