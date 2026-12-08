<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Master\NumberSequence;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class NumberSequenceSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $sequences = [
            // Finance
            ['invoice', 'INV-', '-' . date('Y'), 6, 'yearly'],
            ['bill', 'BILL-', '-' . date('Y'), 6, 'yearly'],
            ['payment', 'PAY-', '', 6, 'monthly'],
            ['journal_entry', 'JE-', '', 6, 'daily'],
            ['credit_note', 'CN-', '-' . date('Y'), 5, 'yearly'],
            ['debit_note', 'DN-', '-' . date('Y'), 5, 'yearly'],
            
            // CRM
            ['customer', 'CUST-', '', 4, 'never'],
            ['supplier', 'SUP-', '', 4, 'never'],
            ['quotation', 'QT-', '-' . date('Y'), 5, 'yearly'],
            
            // Operations
            ['job', 'JOB-', '-' . date('Y'), 5, 'yearly'],
            ['shipment', 'SHP-', '-' . date('Y'), 5, 'yearly'],
            ['trip', 'TRIP-', '', 5, 'monthly'],
            
            // Procurement
            ['purchase_order', 'PO-', '-' . date('Y'), 6, 'yearly'],
            ['purchase_request', 'PR-', '-' . date('Y'), 5, 'yearly'],
            
            // Inventory
            ['material_issue', 'MI-', '', 5, 'monthly'],
            ['stock_transfer', 'ST-', '', 5, 'monthly'],
        ];

        $count = 0;
        foreach ($sequences as [$type, $prefix, $suffix, $padding, $reset]) {
            NumberSequence::firstOrCreate(
                ['tenant_id' => $tenant->id, 'sequence_type' => $type],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'prefix' => $prefix,
                    'suffix' => $suffix,
                    'next_number' => 1,
                    'padding' => $padding,
                    'reset_period' => $reset,
                ]
            );
            $count++;
        }

        $this->command->info("✅ Number Sequences seeded! Total: {$count}");
    }
}