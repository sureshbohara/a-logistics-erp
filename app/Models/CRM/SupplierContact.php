<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class SupplierContact extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = ['tenant_id', 'supplier_id', 'contact_name', 'designation', 'email', 'phone', 'is_primary', 'created_by', 'updated_by'];
    protected $casts = ['is_primary' => 'boolean'];

    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }
}