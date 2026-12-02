<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Master\PaymentTerm;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PaymentTermSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ No tenant found. Please seed tenants first.');
            return;
        }

        $paymentTerms = [
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Cash on Delivery (COD)',
                'term_code' => 'COD',
                'due_days' => 0,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due immediately upon delivery of goods/services.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Cash in Advance (CIA)',
                'term_code' => 'CIA',
                'due_days' => 0,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Full payment required before order is processed.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Immediate Payment',
                'term_code' => 'IMM',
                'due_days' => 0,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due immediately upon invoice receipt.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 7 Days',
                'term_code' => 'NET7',
                'due_days' => 7,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 7 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 15 Days',
                'term_code' => 'NET15',
                'due_days' => 15,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 15 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 30 Days',
                'term_code' => 'NET30',
                'due_days' => 30,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 30 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 45 Days',
                'term_code' => 'NET45',
                'due_days' => 45,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 45 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 60 Days',
                'term_code' => 'NET60',
                'due_days' => 60,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 60 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Net 90 Days',
                'term_code' => 'NET90',
                'due_days' => 90,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due within 90 days of invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => '2/10 Net 30 (Early Payment Discount)',
                'term_code' => '2_10_NET30',
                'due_days' => 30,
                'discount_percentage' => 2.00,
                'discount_days' => 10,
                'description' => '2% discount if paid within 10 days, otherwise net 30 days.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => '5/15 Net 45 (Early Payment Discount)',
                'term_code' => '5_15_NET45',
                'due_days' => 45,
                'discount_percentage' => 5.00,
                'discount_days' => 15,
                'description' => '5% discount if paid within 15 days, otherwise net 45 days.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'End of Month (EOM)',
                'term_code' => 'EOM',
                'due_days' => 30,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment due at the end of the month following the invoice date.',
                'is_active' => true,
            ],
            [
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'term_name' => 'Letter of Credit (LC)',
                'term_code' => 'LC',
                'due_days' => 0,
                'discount_percentage' => 0,
                'discount_days' => null,
                'description' => 'Payment secured through Letter of Credit (common in international trade).',
                'is_active' => true,
            ],
        ];

        foreach ($paymentTerms as $term) {
            PaymentTerm::firstOrCreate(
                [
                    'tenant_id' => $term['tenant_id'],
                    'term_code' => $term['term_code'],
                ],
                $term
            );
        }

        $this->command->info('✅ Payment Terms seeded successfully! Total: ' . count($paymentTerms));
    }
}