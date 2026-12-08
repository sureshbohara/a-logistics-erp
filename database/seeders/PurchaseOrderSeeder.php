<?php

namespace Database\Seeders;

use App\Models\Procurement\{PurchaseOrder, PurchaseOrderItem};
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Supplier;
use App\Models\Procurement\SupplierQuotation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PurchaseOrderSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $branch = Branch::first();
        $supplier = Supplier::first();
        $currency = Currency::where('code', 'NPR')->first();
        $user = User::first();
        $quotation = SupplierQuotation::first();

        if (!$tenant || !$supplier || !$currency || !$user) return;

        $pos = [
            [
                'number' => 'PO-2024-001',
                'items' => [
                    ['Laptop Dell Latitude 5520', 5, 115000, 0, 13],
                    ['A4 Printer Paper (Ream)', 20, 600, 5, 13],
                    ['Ergonomic Office Chair', 10, 14500, 0, 13],
                ]
            ]
        ];

        foreach ($pos as $poData) {
            $po = PurchaseOrder::create([
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'branch_id' => $branch->id,
                'po_number' => $poData['number'],
                'supplier_id' => $supplier->id,
                'quotation_id' => $quotation?->id,
                'order_date' => Carbon::now()->subDays(3),
                'expected_delivery_date' => Carbon::now()->addDays(7),
                'currency_id' => $currency->id,
                'payment_terms' => 'Net 30 days',
                'delivery_terms' => 'Delivered to warehouse',
                'status' => 'approved',
                'created_by' => $user->id,
                'approved_by' => $user->id,
                'approved_at' => Carbon::now()->subDays(2),
            ]);

            $subtotal = 0; $taxTotal = 0;
            foreach ($poData['items'] as $item) {
                $lineTotal = $item[1] * $item[2];
                $discountAmt = $lineTotal * ($item[3] / 100);
                $taxable = $lineTotal - $discountAmt;
                $tax = $taxable * ($item[4] / 100);
                
                $subtotal += $lineTotal;
                $taxTotal += $tax;

                PurchaseOrderItem::create([
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'purchase_order_id' => $po->id,
                    'item_name' => $item[0],
                    'quantity' => $item[1],
                    'received_quantity' => 0,
                    'unit' => 'pcs',
                    'unit_price' => $item[2],
                    'discount' => $discountAmt,
                    'tax_rate' => $item[4],
                    'tax_amount' => $tax,
                    'total_amount' => $taxable + $tax,
                ]);
            }
            $po->update([
                'subtotal' => $subtotal,
                'tax_amount' => $taxTotal,
                'total_amount' => $subtotal + $taxTotal,
            ]);
        }
        $this->command->info('✅ Purchase Orders seeded!');
    }
}