<?php

namespace App\Traits;

trait CalculatesTotals
{
    public function recalculateTotals(string $itemsRelation = 'items'): static
    {
        $subtotal = 0;
        $taxTotal = 0;
        $discountTotal = 0;

        foreach ($this->{$itemsRelation}()->get() as $item) {
            $line = ($item->quantity ?? 0) * ($item->unit_price ?? 0);
            $discount = (float) ($item->discount ?? 0);
            $taxRate = (float) ($item->tax_rate ?? 0);

            $subtotal += $line;
            $discountTotal += $discount;
            $taxTotal += (($line - $discount) * $taxRate) / 100;
        }

        $this->subtotal = $subtotal;
        $this->discount_amount = $discountTotal;
        $this->tax_amount = $taxTotal;
        $this->total_amount = $subtotal - $discountTotal + $taxTotal;
        $this->saveQuietly();

        return $this;
    }
}