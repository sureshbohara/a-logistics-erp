<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Master\Currency; 
use App\Models\Auth\User;
use App\Models\Auth\Role;

class Tenant extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'name', 'code', 'legal_name', 'registration_number', 'pan_number',
        'vat_number', 'email', 'phone', 'address', 'country', 'logo_url',
        'timezone', 'base_currency_id', 'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'status' => 'string',
    ];

    public function baseCurrency(): BelongsTo 
    { 
        return $this->belongsTo(Currency::class, 'base_currency_id'); 
    }

    public function users(): HasMany 
    { 
        return $this->hasMany(User::class); 
    }

    public function branches(): HasMany 
    { 
        return $this->hasMany(\App\Models\Organization\Branch::class); 
    }

    public function roles(): HasMany 
    { 
        return $this->hasMany(Role::class); 
    }

    public function scopeActive(Builder $q): Builder 
    { 
        return $q->where('status', 'active'); 
    }
}