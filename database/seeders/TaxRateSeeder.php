<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Master\TaxRate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TaxRateSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $taxes = [
            // VAT
            ['VAT13', 'VAT (Value Added Tax)', 'vat', 13.00, 'percentage', false],
            ['VAT0', 'Zero Rated (VAT Registered)', 'vat', 0.00, 'percentage', false],
            ['EXEMPT', 'Exempt (No VAT)', 'vat', 0.00, 'percentage', false],

            // TDS (Nepal context)
            ['TDS_SVC_IND', 'TDS on Services (Individual 1.5%)', 'tds', 1.50, 'percentage', false],
            ['TDS_SVC_ORG', 'TDS on Services (Organization 1.5%)', 'tds', 1.50, 'percentage', false],
            ['TDS_RENT', 'TDS on Rent (10%)', 'tds', 10.00, 'percentage', false],
            ['TDS_CONTRACT', 'TDS on Contract (1.5%)', 'tds', 1.50, 'percentage', false],
            ['TDS_INTEREST', 'TDS on Interest (5%)', 'tds', 5.00, 'percentage', false],
            ['TDS_DIVIDEND', 'TDS on Dividend (5%)', 'tds', 5.00, 'percentage', false],

            // Customs Duty 
            ['CD_5', 'Customs Duty - General (5%)', 'other', 5.00, 'percentage', false],
            ['CD_10', 'Customs Duty - Standard (10%)', 'other', 10.00, 'percentage', false],
            ['CD_15', 'Customs Duty - High (15%)', 'other', 15.00, 'percentage', false],
            ['CD_30', 'Customs Duty - Maximum (30%)', 'other', 30.00, 'percentage', false],

            // Service Tax
            ['SVC_FREIGHT', 'Service Tax (Freight Forwarding)', 'service_tax', 13.00, 'percentage', false],
            ['SVC_CUSTOMS', 'Service Tax (Customs Clearance)', 'service_tax', 13.00, 'percentage', false],
        ];

        foreach ($taxes as [$code, $name, $type, $rate, $method, $compound]) {
            TaxRate::firstOrCreate(
                ['tenant_id' => $tenant->id, 'tax_code' => $code],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'tax_name' => $name,
                    'tax_type' => $type, 
                    'rate' => $rate,
                    'calculation_method' => $method,
                    'is_compound' => $compound,
                    'effective_from' => '2020-01-01',
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('✅ Tax Rates seeded! Total: ' . count($taxes));
    }
}