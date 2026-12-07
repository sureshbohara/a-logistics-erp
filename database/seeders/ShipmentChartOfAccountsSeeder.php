<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\ChartOfAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ShipmentChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $accounts = [
            ['EXP-SH-FREIGHT',        'Freight Expense',              'expense',   'operating_expense'],
            ['EXP-SH-CUSTOMS',        'Customs Duty Expense',         'expense',   'operating_expense'],
            ['EXP-SH-PORT',           'Port Charges Expense',         'expense',   'operating_expense'],
            ['EXP-SH-DETENTION',      'Detention / Demurrage',        'expense',   'operating_expense'],
            ['REV-SH-TRANSPORT',      'Shipment Revenue',             'revenue',   'income'],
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

        $this->command->info("✅ Shipment COA seeded. Created: {$created}");
    }
}