<?php

namespace App\Helpers;

class NumberHelper
{
    public static function toDecimal(float|int|string $value, int $precision = 2): float
    {
        return round((float) $value, $precision);
    }

    public static function toWords(float $amount, string $currency = 'NPR'): string
    {
        // simple implementation — use a library like `number-to-words` for production
        return number_format($amount, 2) . ' ' . $currency;
    }
}