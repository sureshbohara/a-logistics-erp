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

class Country extends Model
{


    use HasFactory, HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

   
    protected $fillable = [
        'country_code',
        'country_name',
        'phone_code',
        'is_active',
    ];

 
    protected $casts = [
        'is_active' => 'boolean',
    ];

    
    public function locations(): HasMany
    {
        return $this->hasMany(Location::class);
    }

 
    public function banks(): HasMany
    {
        return $this->hasMany(\App\Models\Finance\Bank::class);
    }

  
    public function hsCodes(): HasMany
    {
        return $this->hasMany(HsCode::class);
    }

  
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

  
    public function getDisplayNameAttribute(): string
    {
        return $this->country_name . ($this->phone_code ? " ({$this->phone_code})" : '');
    }
}