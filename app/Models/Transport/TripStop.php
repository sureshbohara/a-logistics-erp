<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class TripStop extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'trip_id', 'sequence', 'stop_type', 'location_name',
        'address', 'contact_person', 'contact_phone', 'latitude', 'longitude',
        'planned_arrival', 'actual_arrival', 'departure_time', 'waiting_minutes',
        'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'sequence' => 'integer',
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
        'planned_arrival' => 'datetime',
        'actual_arrival' => 'datetime',
        'departure_time' => 'datetime',
        'waiting_minutes' => 'integer',
        'stop_type' => 'string',
        'status' => 'string',
    ];

    public function trip(): BelongsTo { return $this->belongsTo(Trip::class); }
}