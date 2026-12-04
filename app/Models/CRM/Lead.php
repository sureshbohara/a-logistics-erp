<?php

namespace App\Models\CRM;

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
use App\Models\Organization\{Branch, Currency, Employee};

class Lead extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'name', 'company_name', 'email', 'phone', 'source',
        'status', 'estimated_value', 'currency_id', 'assigned_to', 'notes',
        'converted_at', 'converted_to_customer_id', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'status' => 'string',
        'estimated_value' => 'decimal:2',
        'converted_at' => 'datetime',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function assignedTo(): BelongsTo { return $this->belongsTo(Employee::class, 'assigned_to'); }

    public function convertedCustomer(): BelongsTo { return $this->belongsTo(Customer::class, 'converted_to_customer_id'); }

    public function followUps(): HasMany { return $this->hasMany(FollowUp::class); }


    public function scopeActive(Builder $q): Builder { return $q->whereNotIn('status', ['won', 'lost']); }
    
}