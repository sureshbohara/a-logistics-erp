<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Country extends Model
{
    use HasUuids;

    protected $fillable = ['country_code', 'country_name', 'phone_code', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];


    public function locations(): HasMany { return $this->hasMany(\App\Models\Master\Location::class); }

    public function banks(): HasMany { return $this->hasMany(\App\Models\Finance\Bank::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    
}