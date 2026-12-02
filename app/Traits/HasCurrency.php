<?php

namespace App\Traits;

use App\Models\Organization\Currency;

trait HasCurrency
{
    public function currency()
    {
        return $this->belongsTo(Currency::class, 'currency_id');
    }

    public function getFormattedAmountAttribute(): ?string
    {
        $amount = $this->total_amount ?? $this->amount ?? null;
        if ($amount === null) {
            return null;
        }
        return $this->currency?->formatAmount((float) $amount) ?? number_format((float) $amount, 2);
    }
}