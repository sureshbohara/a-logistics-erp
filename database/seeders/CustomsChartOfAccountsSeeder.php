<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\ChartOfAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CustomsChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $accounts = [
            ['EXP-CU-DUTY',       'Customs Duty Expense',        'expense',   'operating_expense'],
            ['EXP-CU-VAT',        'VAT / Sales Tax Expense',     'expense',   'operating_expense'],
            ['LIA-CU-PAYABLE',    'Customs Duty Payable',        'liability', 'current_liability'],
        ];

        $created = 0;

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

            $account->wasRecentlyCreated && $created++;
        }

        $this->command->info("✅ Customs COA seeded. Created: {$created}");
    }
}