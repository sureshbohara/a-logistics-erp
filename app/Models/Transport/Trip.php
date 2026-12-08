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
    Filterable,
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Employee};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;

class Trip extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, HasDocumentUpload, HasStatusHistory, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'trip_number', 'job_id', 'shipment_id',
        'vehicle_id', 'driver_id', 'helper_id', 'origin', 'destination',
        'route_details', 'start_date', 'expected_end_date', 'actual_end_date',
        'starting_odometer', 'ending_odometer', 'distance_km', 'cargo_weight',
        'cargo_packages', 'trip_type', 'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'expected_end_date' => 'datetime',
        'actual_end_date' => 'datetime',
        'starting_odometer' => 'decimal:2',
        'ending_odometer' => 'decimal:2',
        'distance_km' => 'decimal:2',
        'cargo_weight' => 'decimal:2',
        'cargo_packages' => 'integer',
        'trip_type' => 'string',
        'status' => 'string',
    ];

    protected function getSequenceDocumentType(): string { return 'trip'; }


    protected function statusHistoryModel(): string
    {
        return \App\Models\Transport\TripStatusHistory::class;
    }

    protected function statusHistoryForeignKey(): string
    {
        return 'trip_id';
    }


    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function job(): BelongsTo { return $this->belongsTo(Job::class); }
    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
    public function vehicle(): BelongsTo { return $this->belongsTo(Vehicle::class); }
    public function driver(): BelongsTo { return $this->belongsTo(Driver::class); }
    public function helper(): BelongsTo { return $this->belongsTo(Employee::class, 'helper_id'); }

    public function stops(): HasMany { return $this->hasMany(TripStop::class); }
    public function fuelRecords(): HasMany { return $this->hasMany(FuelRecord::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'in_progress'); }

    public function getStatusLabelAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }
}