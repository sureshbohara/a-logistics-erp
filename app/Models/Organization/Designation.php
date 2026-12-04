<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};


use App\Models\Auth\Tenant;

class Designation extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'department_id', 'designation_name', 'designation_code',
        'description', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }

    public function employees(): HasMany { return $this->hasMany(Employee::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    
}