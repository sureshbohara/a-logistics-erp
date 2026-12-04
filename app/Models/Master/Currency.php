<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

class Currency extends Model
{
    use HasFactory, HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;


    protected $fillable = [
        'code',
        'name',
        'symbol',
        'decimal_places',
        'is_active',
    ];


    protected $casts = [
        'is_active' => 'boolean',
        'decimal_places' => 'integer',
    ];


    public function tenants(): HasMany
    {
        return $this->hasMany(\App\Models\Auth\Tenant::class, 'base_currency_id');
    }

    public function fromExchangeRates(): HasMany
    {
        return $this->hasMany(ExchangeRate::class, 'from_currency_id');
    }

  
    public function toExchangeRates(): HasMany
    {
        return $this->hasMany(ExchangeRate::class, 'to_currency_id');
    }

 
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }


    public function getDisplayNameAttribute(): string
    {
        return "{$this->code} - {$this->name} ({$this->symbol})";
    }

 
    public function formatAmount(float $amount): string
    {
        return $this->symbol . ' ' . number_format($amount, $this->decimal_places);
    }
}