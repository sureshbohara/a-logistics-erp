<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;

class SalaryComponent extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'component_code', 'component_name', 'component_type',
        'calculation_type', 'default_value', 'is_taxable', 'is_statutory',
        'is_active', 'description', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'default_value' => 'decimal:2',
        'is_taxable' => 'boolean',
        'is_statutory' => 'boolean',
        'is_active' => 'boolean',
        'component_type' => 'string',
        'calculation_type' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function employeeSalaries(): HasMany { return $this->hasMany(EmployeeSalary::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    public function scopeEarning(Builder $q): Builder { return $q->where('component_type', 'earning'); }

    public function scopeDeduction(Builder $q): Builder { return $q->where('component_type', 'deduction'); }
    
}