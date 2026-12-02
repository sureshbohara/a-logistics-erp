<?php

namespace App\Helpers;

use App\Models\ExchangeRate;
use App\Models\Currency;
use Illuminate\Support\Facades\Auth;

class CurrencyConverter
{
   
    public static function convert(float $amount, string $fromCurrencyId, string $toCurrencyId, ?string $date = null): float
    {
        if ($fromCurrencyId === $toCurrencyId) {
            return $amount;
        }

        $rate = self::getRate($fromCurrencyId, $toCurrencyId, $date);
        
        return $rate ? $amount * $rate : $amount;
    }

  
    public static function getRate(string $fromCurrencyId, string $toCurrencyId, ?string $date = null): ?float
    {
        $date = $date ?? now()->toDateString();

        // Try direct rate
        $rate = ExchangeRate::where('from_currency_id', $fromCurrencyId)
            ->where('to_currency_id', $toCurrencyId)
            ->where('effective_date', '<=', $date)
            ->orderBy('effective_date', 'desc')
            ->value('exchange_rate');

        if ($rate) {
            return (float) $rate;
        }

        // Try reverse rate
        $reverseRate = ExchangeRate::where('from_currency_id', $toCurrencyId)
            ->where('to_currency_id', $fromCurrencyId)
            ->where('effective_date', '<=', $date)
            ->orderBy('effective_date', 'desc')
            ->value('exchange_rate');

        if ($reverseRate) {
            return 1 / (float) $reverseRate;
        }

        // Try via base currency
        $tenant = Auth::user()->tenant;
        $baseCurrencyId = $tenant->base_currency_id;

        if ($baseCurrencyId && $fromCurrencyId !== $baseCurrencyId && $toCurrencyId !== $baseCurrencyId) {
            $rate1 = self::getRate($fromCurrencyId, $baseCurrencyId, $date);
            $rate2 = self::getRate($baseCurrencyId, $toCurrencyId, $date);

            if ($rate1 && $rate2) {
                return $rate1 * $rate2;
            }
        }

        return null;
    }

  
    public static function toBaseCurrency(float $amount, string $currencyId, ?string $date = null): float
    {
        $tenant = Auth::user()->tenant;
        $baseCurrencyId = $tenant->base_currency_id;

        return self::convert($amount, $currencyId, $baseCurrencyId, $date);
    }

  
    public static function fromBaseCurrency(float $amount, string $currencyId, ?string $date = null): float
    {
        $tenant = Auth::user()->tenant;
        $baseCurrencyId = $tenant->base_currency_id;

        return self::convert($amount, $baseCurrencyId, $currencyId, $date);
    }

  
    public static function format(float $amount, string $currencyId): string
    {
        $currency = Currency::find($currencyId);

        if (!$currency) {
            return number_format($amount, 2);
        }

        return $currency->formatAmount($amount);
    }


    public static function getAllRates(?string $date = null): array
    {
        $date = $date ?? now()->toDateString();

        return ExchangeRate::where('effective_date', '<=', $date)
            ->orderBy('effective_date', 'desc')
            ->get()
            ->groupBy(function ($rate) {
                return $rate->from_currency_id . '_' . $rate->to_currency_id;
            })
            ->map(function ($rates) {
                return $rates->first();
            })
            ->toArray();
    }

 
    public static function setRate(string $fromCurrencyId, string $toCurrencyId, float $rate, string $effectiveDate, ?string $source = null): void
    {
        ExchangeRate::updateOrCreate(
            [
                'tenant_id' => Auth::user()->tenant_id,
                'from_currency_id' => $fromCurrencyId,
                'to_currency_id' => $toCurrencyId,
                'effective_date' => $effectiveDate,
            ],
            [
                'exchange_rate' => $rate,
                'source' => $source,
            ]
        );
    }
}