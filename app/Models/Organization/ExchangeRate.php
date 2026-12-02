<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class ExchangeRate extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'from_currency_id', 'to_currency_id', 'exchange_rate',
        'effective_date', 'source', 'created_by', 'updated_by',
    ];

    protected $casts = ['exchange_rate' => 'decimal:6', 'effective_date' => 'date'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function fromCurrency(): BelongsTo { return $this->belongsTo(Currency::class, 'from_currency_id'); }

    public function toCurrency(): BelongsTo { return $this->belongsTo(Currency::class, 'to_currency_id'); }


    public function scopeEffectiveOn(Builder $q, string $date): Builder
    {
        return $q->where('effective_date', '<=', $date)->orderByDesc('effective_date');
    }


    public static function getRate(string $fromId, string $toId, ?string $date = null): ?float
    {
        $date = $date ?? now()->toDateString();
        return static::where('from_currency_id', $fromId)
            ->where('to_currency_id', $toId)
            ->effectiveOn($date)
            ->value('exchange_rate');
    }


    public static function convert(float $amount, string $from, string $to, ?string $date = null): float
    {
        if ($from === $to) return $amount;
        $rate = static::getRate($from, $to, $date);
        return $rate ? $amount * $rate : $amount;
    }
    
}