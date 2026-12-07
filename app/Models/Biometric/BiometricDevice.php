<?php

namespace App\Models\Biometric;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasTenantAndAudit;

class BiometricDevice extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'device_name',
        'serial_number',
        'ip_address',
        'port',
        'device_type',
        'comm_key',
        'is_active',
        'last_sync_at',
    ];

    protected $casts = [
        'port' => 'integer',
        'is_active' => 'boolean',
        'last_sync_at' => 'datetime',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Auth\Tenant::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Organization\Branch::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(BiometricLog::class);
    }
}