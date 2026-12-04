<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class CustomerContact extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customer_id', 'contact_name', 'designation', 'email',
        'phone', 'is_primary', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_primary' => 'boolean', 'is_active' => 'boolean'];

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
}