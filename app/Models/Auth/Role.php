<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, BelongsToMany, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Traits\AuditTrait;
class Role extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, AuditTrait;

    protected $fillable = [
        'tenant_id', 'role_name', 'role_code', 'description',
        'is_system_role', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_system_role' => 'boolean', 'is_active' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'role_has_permissions')->withTimestamps();
    }


    public function userRoles(): HasMany { return $this->hasMany(UserRole::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
}