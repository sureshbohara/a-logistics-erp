<?php

namespace App\Models\Biometric;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class EmployeeBiometricRegistration extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id',
        'employee_id',
        'biometric_device_id',
        'device_user_id',
        'biometric_type',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Organization\Employee::class);
    }
    
    public function device(): BelongsTo
    {
        return $this->belongsTo(BiometricDevice::class, 'biometric_device_id');
    }
}