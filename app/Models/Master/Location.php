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

class Location extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'country_id', 'location_code', 'location_name', 'location_type',
        'city', 'latitude', 'longitude', 'is_active',
    ];

    protected $casts = ['latitude' => 'decimal:7', 'longitude' => 'decimal:7', 'is_active' => 'boolean'];

    public function country(): BelongsTo { return $this->belongsTo(Country::class); }



    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }


    public function scopeOfType(Builder $q, string $type): Builder { return $q->where('location_type', $type); }

    
}