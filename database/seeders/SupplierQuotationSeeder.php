<?php

namespace Database\Seeders;

use App\Models\Procurement\{SupplierQuotation, QuotationItem};
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Supplier;
use App\Models\Procurement\PurchaseRequest;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class SupplierQuotationSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $branch = Branch::first();
        $supplier = Supplier::first();
        $currency = Currency::where('code', 'NPR')->first();
        $request = PurchaseRequest::first();

        if (!$tenant || !$supplier || !$currency) return;

        $quotations = [
            [
                'number' => 'SQ-2024-001',
                'items' => [
                    ['Laptop Dell Latitude 5520', 5, 115000, 0, 13],
                    ['A4 Printer Paper (Ream)', 20, 600, 5, 13],
                    ['Ergonomic Office Chair', 10, 14500, 0, 13],
                ]
            ]
        ];

        foreach ($quotations as $q) {
            $sq = SupplierQuotation::create([
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'branch_id' => $branch?->id,
                'quotation_number' => $q['number'],
                'request_id' => $request?->id,
                'supplier_id' => $supplier->id,
                'quotation_date' => Carbon::now()->subDays(5),
                'valid_until' => Carbon::now()->addDays(15),
                'currency_id' => $currency->id,
                'delivery_terms' => 'Delivered to warehouse',
                'payment_terms' => 'Net 30 days',
                'status' => 'accepted',
            ]);

            $subtotal = 0; $taxTotal = 0;
            foreach ($q['items'] as $item) {
                $lineTotal = $item[1] * $item[2];
                $discountAmt = $lineTotal * ($item[3] / 100);
                $taxable = $lineTotal - $discountAmt;
                $tax = $taxable * ($item[4] / 100);
                
                $subtotal += $lineTotal;
                $taxTotal += $tax;

                QuotationItem::create([
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'quotation_id' => $sq->id,
                    'item_name' => $item[0],
                    'quantity' => $item[1],
                    'unit' => 'pcs',
                    'unit_price' => $item[2],
                    'discount' => $discountAmt,
                    'tax_rate' => $item[4],
                    'tax_amount' => $tax,
                    'total_amount' => $taxable + $tax,
                ]);
            }
            $sq->update([
                'subtotal' => $subtotal,
                'tax_amount' => $taxTotal,
                'total_amount' => $subtotal + $taxTotal,
            ]);
        }
        $this->command->info('✅ Supplier Quotations seeded!');
    }
}