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
            $this->command->error('Run CurrencySeeder first!');
            return;
        }

        $tenants = [
            [
                'code' => 'ORG-001',
                'name' => 'Global Logistics Pvt Ltd',
                'legal_name' => 'Global Logistics Private Limited',
                'registration_number' => 'REG-2024-001',
                'pan_number' => '123456789',
                'vat_number' => '987654321',
                'email' => 'info@globallogistics.com',
                'phone' => '+977-1-4567890',
                'address' => 'New Road, Kathmandu',
                'country' => 'Nepal',
            ],
            [
                'code' => 'ORG-002',
                'name' => 'Himalayan Trading Pvt Ltd',
                'legal_name' => 'Himalayan Trading Private Limited',
                'registration_number' => 'REG-2024-002',
                'pan_number' => '223456789',
                'vat_number' => '887654321',
                'email' => 'info@himalayantrading.com',
                'phone' => '+977-1-4567891',
                'address' => 'Pokhara, Nepal',
                'country' => 'Nepal',
            ],
            [
                'code' => 'ORG-003',
                'name' => 'Everest Technologies Pvt Ltd',
                'legal_name' => 'Everest Technologies Private Limited',
                'registration_number' => 'REG-2024-003',
                'pan_number' => '323456789',
                'vat_number' => '787654321',
                'email' => 'info@everesttech.com',
                'phone' => '+977-1-4567892',
                'address' => 'Lalitpur, Nepal',
                'country' => 'Nepal',
            ],
        ];

        foreach ($tenants as $data) {

            Tenant::firstOrCreate(
                ['code' => $data['code']],
                array_merge($data, [
                    'id' => (string) Str::uuid(),
                    'timezone' => 'Asia/Kathmandu',
                    'base_currency_id' => $baseCurrency->id,
                    'status' => 'active',
                ])
            );

            $this->command->info(
                'Tenant seeded: ' . $data['code']
            );
        }

        $this->command->info('All 3 tenants seeded successfully!');
    }
}
