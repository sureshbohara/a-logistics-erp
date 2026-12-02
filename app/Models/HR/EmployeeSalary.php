<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class EmployeeSalary extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'employee_id', 'salary_component_id', 'amount',
        'effective_from', 'effective_to', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'effective_from' => 'date',
        'effective_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function component(): BelongsTo { return $this->belongsTo(SalaryComponent::class, 'salary_component_id'); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
    public function scopeEffectiveOn(Builder $q, string $date): Builder
    {
        return $q->where('effective_from', '<=', $date)
            ->where(fn ($q) => $q->whereNull('effective_to')->orWhere('effective_to', '>=', $date));
    }
}