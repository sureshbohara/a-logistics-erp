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
            ['invoice', 'INV-', 6, 'yearly'],
            ['bill', 'BILL-', 6, 'yearly'],
            ['purchase_order', 'PO-', 6, 'yearly'],
            ['job', 'JOB-', 5, 'yearly'],
            ['shipment', 'SHP-', 5, 'yearly'],
            ['customer', 'CUST-', 4, 'never'],
            ['supplier', 'SUP-', 4, 'never'],
            ['quotation', 'QT-', 5, 'yearly'],
        ];

        foreach ($sequences as [$type, $prefix, $padding, $reset]) {
            NumberSequence::firstOrCreate(
                ['tenant_id' => $tenant->id, 'sequence_type' => $type],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'prefix' => $prefix,
                    'suffix' => '',
                    'next_number' => 1,
                    'padding' => $padding,
                    'reset_period' => $reset,
                ]
            );
        }

        $this->command->info('✅ Number Sequences seeded! Total: ' . count($sequences));
    }
}