<?php
namespace App\Services\Finance;

use Illuminate\Support\Facades\Auth;

class InvoiceItemService
{
    public function calculateTotals(array $items): array
    {
        $subtotal = 0; $discountAmount = 0; $taxAmount = 0;

        foreach ($items as $item) {
            $quantity = max(0, (float) ($item['quantity'] ?? 0));
            $unitPrice = max(0, (float) ($item['unit_price'] ?? 0));
            $discount = max(0, (float) ($item['discount'] ?? 0));
            $taxRate = max(0, (float) ($item['tax_rate'] ?? 0));

            $lineAmount = $quantity * $unitPrice;
            $taxableAmount = max(0, $lineAmount - $discount);

            $subtotal += $lineAmount;
            $discountAmount += $discount;
            $taxAmount += $taxableAmount * ($taxRate / 100);
        }

        return [
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'total_amount' => $subtotal - $discountAmount + $taxAmount,
        ];
    }

    public function prepare(array $item, int $index, string $invoiceId): array
    {
        $type = $item['item_type'] ?? 'charge';
        $quantity = max(0, (float) ($item['quantity'] ?? 0));
        $unitPrice = max(0, (float) ($item['unit_price'] ?? 0));
        $discount = max(0, (float) ($item['discount'] ?? 0));
        $taxRate = max(0, (float) ($item['tax_rate'] ?? 0));

        $lineAmount = $quantity * $unitPrice;
        $taxableAmount = max(0, $lineAmount - $discount);
        $taxAmount = $taxableAmount * ($taxRate / 100);

        return [
            'tenant_id' => Auth::user()->tenant_id,
            'invoice_id' => $invoiceId,
            'created_by' => Auth::id(),
            'item_type' => $type,
            'charge_code_id' => $type === 'charge' ? ($item['charge_code_id'] ?? null) : null,
            'inventory_item_id' => $type === 'inventory' ? ($item['inventory_item_id'] ?? null) : null,
            'item_name' => $item['item_name'] ?? '',
            'description' => $item['description'] ?? '',
            'quantity' => $quantity,
            'unit' => $item['unit'] ?? 'job',
            'unit_price' => $unitPrice,
            'discount' => $discount,
            'tax_id' => $item['tax_id'] ?: null,
            'tax_rate' => $taxRate,
            'tax_amount' => $taxAmount,
            'total' => $taxableAmount + $taxAmount,
            'sort_order' => $index,
        ];
    }
}