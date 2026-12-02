<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\{HasTenantAndAudit, HasNumbering};
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Department};
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;

class CarryingOperation extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, HasNumbering;

    protected $fillable = [
        'tenant_id', 'branch_id', 'carrying_number', 'job_id', 'shipment_id',
        'cargo_description', 'package_count', 'total_weight', 'total_volume_cbm',
        'origin', 'destination', 'assigned_team_id', 'assigned_vehicle_id',
        'start_date', 'completion_date', 'operation_type', 'status',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'package_count' => 'integer',
        'total_weight' => 'decimal:3',
        'total_volume_cbm' => 'decimal:3',
        'start_date' => 'datetime',
        'completion_date' => 'datetime',
        'operation_type' => 'string',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }

    public function team(): BelongsTo { return $this->belongsTo(Department::class, 'assigned_team_id'); }

    public function vehicle(): BelongsTo { return $this->belongsTo(Vehicle::class, 'assigned_vehicle_id'); }

    public function assignments(): HasMany { return $this->hasMany(CarryingAssignment::class); }

    public function expenses(): HasMany { return $this->hasMany(CarryingExpense::class); }


    protected function getSequenceDocumentType(): string { return 'carrying_operation'; }
    
}