<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\HR\SalaryComponent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SalaryComponentSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();
        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $components = [
            // ── Earnings ───────────────────────────────
            [
                'component_code'   => 'BASIC',
                'component_name'   => 'Basic Salary',
                'component_type'   => 'earning',
                'calculation_type' => 'fixed',
                'default_value'    => 0,
                'is_taxable'       => true,
                'is_statutory'     => false,
                'description'      => 'Base salary before any allowances',
            ],
            [
                'component_code'   => 'HRA',
                'component_name'   => 'House Rent Allowance',
                'component_type'   => 'earning',
                'calculation_type' => 'percentage_of_basic',
                'default_value'    => 40.00,
                'is_taxable'       => true,
                'is_statutory'     => false,
                'description'      => '40% of basic salary',
            ],
            [
                'component_code'   => 'DA',
                'component_name'   => 'Dearness Allowance',
                'component_type'   => 'earning',
                'calculation_type' => 'percentage_of_basic',
                'default_value'    => 10.00,
                'is_taxable'       => true,
                'is_statutory'     => false,
            ],
            [
                'component_code'   => 'TA',
                'component_name'   => 'Travel Allowance',
                'component_type'   => 'earning',
                'calculation_type' => 'fixed',
                'default_value'    => 5000.00,
                'is_taxable'       => false,
                'is_statutory'     => false,
            ],
            [
                'component_code'   => 'MEDICAL',
                'component_name'   => 'Medical Allowance',
                'component_type'   => 'earning',
                'calculation_type' => 'fixed',
                'default_value'    => 2000.00,
                'is_taxable'       => false,
                'is_statutory'     => false,
            ],
            [
                'component_code'   => 'OVERTIME',
                'component_name'   => 'Overtime Pay',
                'component_type'   => 'earning',
                'calculation_type' => 'formula',
                'default_value'    => 0,
                'is_taxable'       => true,
                'is_statutory'     => false,
            ],

            // ── Deductions ─────────────────────────────
            [
                'component_code'   => 'PF',
                'component_name'   => 'Provident Fund',
                'component_type'   => 'deduction',
                'calculation_type' => 'percentage_of_basic',
                'default_value'    => 12.00,
                'is_taxable'       => false,
                'is_statutory'     => true,
                'description'      => 'Employee PF contribution (12%)',
            ],
            [
                'component_code'   => 'SSF',
                'component_name'   => 'Social Security Fund',
                'component_type'   => 'deduction',
                'calculation_type' => 'percentage_of_basic',
                'default_value'    => 11.00,
                'is_taxable'       => false,
                'is_statutory'     => true,
            ],
            [
                'component_code'   => 'TAX',
                'component_name'   => 'Income Tax',
                'component_type'   => 'deduction',
                'calculation_type' => 'formula',
                'default_value'    => 0,
                'is_taxable'       => false,
                'is_statutory'     => true,
            ],
            [
                'component_code'   => 'LOAN',
                'component_name'   => 'Loan Deduction',
                'component_type'   => 'deduction',
                'calculation_type' => 'fixed',
                'default_value'    => 0,
                'is_taxable'       => false,
                'is_statutory'     => false,
            ],
            [
                'component_code'   => 'ADVANCE',
                'component_name'   => 'Salary Advance',
                'component_type'   => 'deduction',
                'calculation_type' => 'fixed',
                'default_value'    => 0,
                'is_taxable'       => false,
                'is_statutory'     => false,
            ],
            [
                'component_code'   => 'LOP',
                'component_name'   => 'Loss of Pay',
                'component_type'   => 'deduction',
                'calculation_type' => 'formula',
                'default_value'    => 0,
                'is_taxable'       => false,
                'is_statutory'     => false,
                'description'      => 'Unpaid leave deduction',
            ],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($components as $component) {
            $record = SalaryComponent::firstOrCreate(
                [
                    'tenant_id'      => $tenant->id,
                    'component_code' => $component['component_code'],
                ],
                array_merge($component, [
                    'id'        => (string) Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'is_active' => true,
                ])
            );

            $record->wasRecentlyCreated ? $created++ : $skipped++;
        }

        $this->command->info("✅ Salary Components seeded. Created: {$created} | Skipped: {$skipped}");
    }
}