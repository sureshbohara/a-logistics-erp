<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Organization\Country;
use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

class HsCode extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $table = 'hs_codes';

    protected $fillable = [
        'country_id', 'hs_code', 'description', 'unit',
        'customs_duty_rate', 'excise_rate', 'vat_rate', 'other_rate', 'is_active',
    ];

    protected $casts = [
        'customs_duty_rate' => 'decimal:4',
        'excise_rate' => 'decimal:4',
        'vat_rate' => 'decimal:4',
        'other_rate' => 'decimal:4',
        'is_active' => 'boolean',
    ];

    public function country(): BelongsTo { return $this->belongsTo(Country::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    public function scopeByCode(Builder $q, string $code): Builder { return $q->where('hs_code', $code); }

    
}