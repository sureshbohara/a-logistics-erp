<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, HasOne};
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Traits\HasUuidRouteKey; 
use App\Traits\AuditTrait; 
class User extends Authenticatable
{
    use HasUuids, SoftDeletes, Notifiable, AuditTrait, HasUuidRouteKey;

    protected $fillable = [
        'tenant_id', 'employee_id', 'username', 'email', 'password',
        'is_email_verified', 'is_active', 'is_locked', 'failed_login_attempts',
        'last_login_at', 'password_changed_at', 'created_by', 'updated_by',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_email_verified' => 'boolean',
        'is_active' => 'boolean',
        'is_locked' => 'boolean',
        'failed_login_attempts' => 'integer',
        'last_login_at' => 'datetime',
        'password_changed_at' => 'datetime',
    ];

    public function tenant(): BelongsTo 
    { 
        return $this->belongsTo(Tenant::class); 
    }



    public function employee(): BelongsTo
    {
     return $this->belongsTo(
        \App\Models\Organization\Employee::class,
        'employee_id',
        'id'
    );
   }

   

    public function userRoles(): HasMany 
    { 
        return $this->hasMany(UserRole::class); 
    }

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'user_roles')
            ->withPivot(['branch_id', 'department_id', 'assigned_by', 'assigned_at'])
            ->withTimestamps();
    }

    public function mfa(): HasOne 
    { 
        return $this->hasOne(UserMfa::class); 
    }

    public function backupCodes(): HasMany 
    { 
        return $this->hasMany(BackupCode::class); 
    }

    public function loginHistories(): HasMany 
    { 
        return $this->hasMany(LoginHistory::class); 
    }

    public function hasPermission(string $permissionCode): bool
    {
        return $this->roles()
            ->whereHas('permissions', fn ($q) => $q->where('permission_code', $permissionCode))
            ->exists();
    }

    public function hasRole(string $roleCode): bool
    {
        return $this->roles()->where('role_code', $roleCode)->exists();
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_active', true)->where('is_locked', false);
    }
}