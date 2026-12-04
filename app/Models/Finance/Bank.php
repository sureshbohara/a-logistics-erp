<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Models\Organization\Country;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};


class Bank extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'country_id', 'bank_name', 'bank_code', 'swift_code', 'branch_name',
        'address', 'phone', 'email', 'website', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function country(): BelongsTo { return $this->belongsTo(Country::class); }

    public function accounts(): HasMany { return $this->hasMany(BankAccount::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    public function scopeByCode(Builder $q, string $code): Builder { return $q->where('bank_code', $code); }
    
}