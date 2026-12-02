<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class VehicleAssignment extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'vehicle_id', 'driver_id', 'trip_id', 'assigned_by',
        'assigned_at', 'released_at', 'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = ['assigned_at' => 'datetime', 'released_at' => 'datetime', 'status' => 'string'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function vehicle(): BelongsTo { return $this->belongsTo(Vehicle::class); }

    public function driver(): BelongsTo { return $this->belongsTo(Driver::class); }

    public function trip(): BelongsTo { return $this->belongsTo(Trip::class); }

    public function assignedBy(): BelongsTo { return $this->belongsTo(User::class, 'assigned_by'); }
    
}