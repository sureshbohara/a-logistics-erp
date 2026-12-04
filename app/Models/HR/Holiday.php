<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;

class Holiday extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'holiday_name', 'holiday_date', 'holiday_type',
        'is_paid', 'is_recurring', 'description', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'holiday_date' => 'date',
        'is_paid' => 'boolean',
        'is_recurring' => 'boolean',
        'holiday_type' => 'string',
    ];


    public function scopeIsToday(Builder $q): Builder 
    { 
        return $q->whereDate('holiday_date', now()); 
    }

    public function scopeUpcoming(Builder $q, int $limit = 5): Builder 
    { 
        return $q->where('holiday_date', '>=', now())
                 ->orderBy('holiday_date', 'asc')
                 ->limit($limit); 
    }

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function scopeForYear(Builder $q, int $year): Builder { return $q->whereYear('holiday_date', $year); }
}