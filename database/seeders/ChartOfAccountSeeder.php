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
            $this->command->error('Run TenantSeeder first!');
            return;
        }

        $accounts = [

            /*
            |--------------------------------------------------------------------------
            | ASSETS
            |--------------------------------------------------------------------------
            */

            [
                'account_code' => '1000',
                'account_name' => 'Current Assets',
                'account_type' => 'asset',
                'parent_code' => null,
                'is_group' => true,
            ],
            [
                'account_code' => '1100',
                'account_name' => 'Cash and Cash Equivalents',
                'account_type' => 'asset',
                'parent_code' => '1000',
                'is_group' => true,
            ],
            [
                'account_code' => '1110',
                'account_name' => 'Cash in Hand',
                'account_type' => 'asset',
                'parent_code' => '1100',
                'is_group' => false,
            ],
            [
                'account_code' => '1120',
                'account_name' => 'Bank Account',
                'account_type' => 'asset',
                'parent_code' => '1100',
                'is_group' => false,
            ],
            [
                'account_code' => '1200',
                'account_name' => 'Accounts Receivable',
                'account_type' => 'asset',
                'parent_code' => '1000',
                'is_group' => false,
            ],
            [
                'account_code' => '1300',
                'account_name' => 'Inventory',
                'account_type' => 'asset',
                'parent_code' => '1000',
                'is_group' => false,
            ],
            [
                'account_code' => '1400',
                'account_name' => 'Employee Loans Receivable',
                'account_type' => 'asset',
                'parent_code' => '1000',
                'is_group' => false,
            ],
            [
                'account_code' => '1500',
                'account_name' => 'Fixed Assets',
                'account_type' => 'asset',
                'parent_code' => null,
                'is_group' => true,
            ],

            /*
            |--------------------------------------------------------------------------
            | LIABILITIES
            |--------------------------------------------------------------------------
            */

            [
                'account_code' => '2000',
                'account_name' => 'Current Liabilities',
                'account_type' => 'liability',
                'parent_code' => null,
                'is_group' => true,
            ],
            [
                'account_code' => '2100',
                'account_name' => 'Accounts Payable',
                'account_type' => 'liability',
                'parent_code' => '2000',
                'is_group' => false,
            ],
            [
                'account_code' => '2200',
                'account_name' => 'VAT Payable',
                'account_type' => 'liability',
                'parent_code' => '2000',
                'is_group' => false,
            ],
            [
                'account_code' => '2500',
                'account_name' => 'Long Term Liabilities',
                'account_type' => 'liability',
                'parent_code' => null,
                'is_group' => true,
            ],

            /*
            |--------------------------------------------------------------------------
            | EQUITY
            |--------------------------------------------------------------------------
            */

            [
                'account_code' => '3000',
                'account_name' => 'Owner Equity',
                'account_type' => 'equity',
                'parent_code' => null,
                'is_group' => true,
            ],

            /*
            |--------------------------------------------------------------------------
            | REVENUE
            |--------------------------------------------------------------------------
            */

            [
                'account_code' => '4000',
                'account_name' => 'Sales Revenue',
                'account_type' => 'revenue',
                'parent_code' => null,
                'is_group' => true,
            ],
            [
                'account_code' => '4100',
                'account_name' => 'Service Revenue',
                'account_type' => 'revenue',
                'parent_code' => null,
                'is_group' => false,
            ],
            [
                'account_code' => '4200',
                'account_name' => 'Freight Revenue',
                'account_type' => 'revenue',
                'parent_code' => null,
                'is_group' => false,
            ],
            [
                'account_code' => '4300',
                'account_name' => 'Interest Income',
                'account_type' => 'revenue',
                'parent_code' => '4000',
                'is_group' => false,
            ],

            /*
            |--------------------------------------------------------------------------
            | EXPENSES
            |--------------------------------------------------------------------------
            */

            [
                'account_code' => '5000',
                'account_name' => 'Cost of Goods Sold',
                'account_type' => 'expense',
                'parent_code' => null,
                'is_group' => true,
            ],
            [
                'account_code' => '5100',
                'account_name' => 'Freight Cost',
                'account_type' => 'expense',
                'parent_code' => '5000',
                'is_group' => false,
            ],
            [
                'account_code' => '5200',
                'account_name' => 'Customs Duty',
                'account_type' => 'expense',
                'parent_code' => '5000',
                'is_group' => false,
            ],
            [
                'account_code' => '5300',
                'account_name' => 'Transport Cost',
                'account_type' => 'expense',
                'parent_code' => '5000',
                'is_group' => false,
            ],
            [
                'account_code' => '6000',
                'account_name' => 'Operating Expenses',
                'account_type' => 'expense',
                'parent_code' => null,
                'is_group' => true,
            ],
            [
                'account_code' => '6100',
                'account_name' => 'Salaries',
                'account_type' => 'expense',
                'parent_code' => '6000',
                'is_group' => false,
            ],
            [
                'account_code' => '6200',
                'account_name' => 'Rent',
                'account_type' => 'expense',
                'parent_code' => '6000',
                'is_group' => false,
            ],
        ];

        $createdAccounts = [];

        foreach ($accounts as $acc) {

            $parentId = null;

            if ($acc['parent_code']) {
                $parentId = $createdAccounts[$acc['parent_code']]
                    ?? ChartOfAccount::where('tenant_id', $tenant->id)
                        ->where('account_code', $acc['parent_code'])
                        ->value('id');

                if (!$parentId) {
                    $this->command->error(
                        "Parent account {$acc['parent_code']} not found."
                    );

                    continue;
                }
            }

            $account = ChartOfAccount::firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'account_code' => $acc['account_code'],
                ],
                [
                    'id' => Str::uuid(),
                    'account_name' => $acc['account_name'],
                    'account_type' => $acc['account_type'],
                    'parent_id' => $parentId,
                    'is_group' => $acc['is_group'],
                    'is_active' => true,
                    'description' => $acc['account_name'] . ' Account',
                ]
            );

            $createdAccounts[$acc['account_code']] = $account->id;


            $account->update([
                'parent_id' => $parentId,
                'is_group' => $acc['is_group'],
                'is_active' => true,
            ]);
        }

        $this->command->info(
            'Chart of Accounts seeded successfully. Total configured: '
            . count($accounts)
        );
    }
}
