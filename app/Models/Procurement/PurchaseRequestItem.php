<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class PurchaseRequestItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'request_id', 'item_name', 'description', 'quantity', 'unit',
        'estimated_unit_price', 'estimated_total', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'estimated_unit_price' => 'decimal:2',
        'estimated_total' => 'decimal:2',
    ];

    public function request(): BelongsTo { return $this->belongsTo(PurchaseRequest::class, 'request_id'); }
}