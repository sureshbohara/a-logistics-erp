<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Finance\Bank;
use App\Models\Finance\BankAccount;
use App\Models\Master\Currency;
use App\Models\Organization\Branch;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BankAccountSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $headOffice = Branch::where('is_head_office', true)->first();
        $npr = Currency::where('code', 'NPR')->first();
        $usd = Currency::where('code', 'USD')->first();

        if (!$tenant || !$headOffice || !$npr || !$usd) {
            $this->command->error('❌ Run Tenant, Branch & Currency seeders first!');
            return;
        }

        $accounts = [
            ['Global Logistics - Nabil Bank', '001234567890', 'Nabil Bank', 'New Road Branch', 'current', true, $npr->id],
            ['Global Logistics - NIC Asia', '987654321000', 'NIC Asia Bank', 'Baluwatar Branch', 'current', false, $npr->id],
            ['Global Logistics - SBI Nepal', 'SBI0012345', 'SBI Nepal', 'Durbar Marg', 'savings', false, $npr->id],
            ['Global Logistics - USD Account', 'USD00123456', 'Himalayan Bank', 'Main Branch', 'current', false, $usd->id],
        ];

        foreach ($accounts as [$accountName, $number, $bankName, $branchName, $type, $isDefault, $currencyId]) {
            
            $bank = Bank::firstOrCreate(
                ['bank_name' => $bankName],
                [
                    'id' => Str::uuid(),
                    'branch_name' => $branchName,
                    'is_active' => true,
                ]
            );


            BankAccount::firstOrCreate(
                ['tenant_id' => $tenant->id, 'account_number' => $number],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'branch_id' => $headOffice->id,
                    'bank_id' => $bank->id, 
                    'currency_id' => $currencyId,
                    'account_name' => $accountName,
                    'account_type' => $type,
                    'opening_balance' => 0, 
                    'current_balance' => 0, 
                    'is_default' => $isDefault,
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('✅ Bank Accounts seeded! Total: ' . count($accounts));
    }
}