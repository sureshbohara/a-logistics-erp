<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};
use App\Models\Auth\Tenant;

class EmployeeDocument extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'employee_id', 'document_type', 'document_number',
        'file_key', 'expiry_date', 'uploaded_by', 'created_by', 'updated_by',
    ];

    protected $casts = ['expiry_date' => 'date'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function uploader(): BelongsTo { return $this->belongsTo(\App\Models\Auth\User::class, 'uploaded_by'); }
}