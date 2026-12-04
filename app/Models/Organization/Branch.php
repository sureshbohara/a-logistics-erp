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

class Branch extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_code', 'branch_name', 'branch_type', 'email',
        'phone', 'address', 'city', 'province', 'country', 'manager_id',
        'is_head_office', 'status', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_head_office' => 'boolean', 'status' => 'string'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function manager(): BelongsTo { return $this->belongsTo(Employee::class, 'manager_id'); }


    public function departments(): HasMany { return $this->hasMany(Department::class); }

    public function employees(): HasMany { return $this->hasMany(Employee::class); }

    public function bankAccounts(): HasMany { return $this->hasMany(\App\Models\Finance\BankAccount::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'active'); }

    public function scopeHeadOffice(Builder $q): Builder { return $q->where('is_head_office', true); }
    
}