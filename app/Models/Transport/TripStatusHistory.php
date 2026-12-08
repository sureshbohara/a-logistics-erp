<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class TripStatusHistory extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 
        'trip_id', 
        'previous_status', 
        'new_status', 
        'changed_by', 
        'remarks', 
        'changed_at'
    ];

    protected $casts = [
        'changed_at' => 'datetime',
    ];

    public function trip(): BelongsTo 
    { 
        return $this->belongsTo(Trip::class, 'trip_id'); 
    }
}