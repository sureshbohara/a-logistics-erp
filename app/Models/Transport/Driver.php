<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class Driver extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'employee_id', 'driver_code', 'driver_name', 'phone',
        'alternate_phone', 'address', 'license_number', 'license_category',
        'license_issue_date', 'license_expiry', 'emergency_contact_name',
        'emergency_contact', 'blood_group', 'salary', 'employment_type',
        'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'license_issue_date' => 'date',
        'license_expiry' => 'date',
        'salary' => 'decimal:2',
        'employment_type' => 'string',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }
    public function trips(): HasMany { return $this->hasMany(Trip::class); }
    public function assignments(): HasMany { return $this->hasMany(VehicleAssignment::class); }
    public function fuelRecords(): HasMany { return $this->hasMany(FuelRecord::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'active'); }

    public function getStatusLabelAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }
}