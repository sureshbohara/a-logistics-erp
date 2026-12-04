<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasNumbering,
    HasDocumentUpload, 
    HasStatusHistory, 
    Filterable
};

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;

class Vehicle extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, HasDocumentUpload, HasStatusHistory, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'vehicle_number', 'vehicle_type', 'vehicle_category',
        'brand', 'model', 'manufacture_year', 'chassis_number', 'engine_number',
        'capacity_kg', 'capacity_cbm', 'registration_date', 'registration_expiry',
        'insurance_expiry', 'fitness_certificate_expiry', 'ownership_type',
        'owner_name', 'owner_contact', 'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'manufacture_year' => 'integer',
        'capacity_kg' => 'decimal:2',
        'capacity_cbm' => 'decimal:3',
        'registration_date' => 'date',
        'registration_expiry' => 'date',
        'insurance_expiry' => 'date',
        'fitness_certificate_expiry' => 'date',
        'ownership_type' => 'string',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function trips(): HasMany { return $this->hasMany(Trip::class); }
    public function assignments(): HasMany { return $this->hasMany(VehicleAssignment::class); }
    public function fuelRecords(): HasMany { return $this->hasMany(FuelRecord::class); }
    public function maintenances(): HasMany { return $this->hasMany(VehicleMaintenance::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'active'); }

    public function getStatusLabelAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }
}