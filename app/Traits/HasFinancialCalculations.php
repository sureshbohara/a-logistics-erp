<?php

namespace App\Traits;

use App\Models\Organization\{Currency, ExchangeRate};

trait HasFinancialCalculations
{
    public function calculateBaseAmount(float $amount, string $currencyId, ?string $date = null): float
    {
        $baseId = auth()->user()?->tenant?->base_currency_id;
        if (!$baseId || $currencyId === $baseId) {
            return $amount;
        }
        $rate = ExchangeRate::getRate($currencyId, $baseId, $date);
        return $rate ? $amount * $rate : $amount;
    }

    public function convertCurrency(float $amount, string $from, string $to, ?string $date = null): float
    {
        return $from === $to ? $amount : ExchangeRate::convert($amount, $from, $to, $date);
    }

    public function calculateTax(float $amount, float $taxRate, string $method = 'percentage'): float
    {
        return $method === 'percentage' ? $amount * ($taxRate / 100) : $taxRate;
    }

    public function calculateDiscount(float $amount, float $discount, string $type = 'amount'): float
    {
        return $type === 'percentage' ? $amount * ($discount / 100) : $discount;
    }

    public function calculateTotal(float $subtotal, float $tax = 0, float $discount = 0, float $shipping = 0): float
    {
        return $subtotal + $tax - $discount + $shipping;
    }

    public function calculateDueAmount(float $total, float $paid, float $credit = 0): float
    {
        return $total - $paid - $credit;
    }

    public function formatCurrency(float $amount, ?string $currencyId = null): string
    {
        $currencyId = $currencyId ?? $this->currency_id ?? null;
        if (!$currencyId) {
            return number_format($amount, 2);
        }
        return Currency::find($currencyId)?->formatAmount($amount) ?? number_format($amount, 2);
    }

    public function calculateProfit(float $revenue, float $cost): float
    {
        return $revenue - $cost;
    }

    public function calculateProfitMargin(float $revenue, float $cost): float
    {
        return $revenue == 0 ? 0 : (($revenue - $cost) / $revenue) * 100;
    }
}