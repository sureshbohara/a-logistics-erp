<?php

namespace App\Models\Biometric;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class BiometricLog extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id',
        'biometric_device_id',
        'device_user_id',
        'employee_id',
        'punch_time',
        'punch_type',
        'verification_type',
        'work_code',
        'is_synced',
    ];

    protected $casts = [
        'punch_time' => 'datetime',
        'punch_type' => 'integer',
        'is_synced' => 'boolean',
    ];

    public function device(): BelongsTo
    {
        return $this->belongsTo(BiometricDevice::class, 'biometric_device_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Organization\Employee::class);
    }
}