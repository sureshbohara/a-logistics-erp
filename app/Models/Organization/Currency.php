<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Currency extends Model
{
    use HasUuids;

    protected $fillable = ['code', 'name', 'symbol', 'decimal_places', 'is_active'];
    protected $casts = ['decimal_places' => 'integer', 'is_active' => 'boolean'];

    public function exchangeRates(): HasMany { return $this->hasMany(ExchangeRate::class, 'from_currency_id'); }

    public function bankAccounts(): HasMany { return $this->hasMany(\App\Models\Finance\BankAccount::class); }



    public function formatAmount(float $amount): string
    {
        return $this->symbol . ' ' . number_format($amount, $this->decimal_places ?? 2);
    }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    
}