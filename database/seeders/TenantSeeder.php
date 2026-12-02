<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Master\Currency;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TenantSeeder extends Seeder
{
    public function run(): void
    {
        $baseCurrency = Currency::where('code', 'NPR')->first();

        if (!$baseCurrency) {
            $this->command->error('❌ Run CurrencySeeder first!');
            return;
        }

   
        $tenant = Tenant::firstOrCreate(
            ['code' => 'ORG-001'], 
            [
                'id' => Str::uuid(),
                'name' => 'Global Logistics Pvt Ltd',
                'legal_name' => 'Global Logistics Private Limited',
                'registration_number' => 'REG-2024-001',
                'pan_number' => '123456789',
                'vat_number' => '987654321',
                'email' => 'info@globallogistics.com',
                'phone' => '+977-1-4567890',
                'address' => 'New Road, Kathmandu',
                'country' => 'Nepal',
                'timezone' => 'Asia/Kathmandu',
                'base_currency_id' => $baseCurrency->id,
                'status' => 'active',
            ]
        );

        $this->command->info('✅ Tenant seeded! Code: ' . $tenant->code);
    }
}