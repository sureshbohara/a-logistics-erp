<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};
class PurchaseOrderItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'purchase_order_id', 'quotation_item_id', 'item_name',
        'description', 'quantity', 'received_quantity', 'unit', 'unit_price',
        'discount', 'tax_rate', 'tax_amount', 'total_amount', 'remarks',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'received_quantity' => 'decimal:3',
        'unit_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    public function purchaseOrder(): BelongsTo { return $this->belongsTo(PurchaseOrder::class); }
    // public function quotationItem(): BelongsTo { return $this->belongsTo(QuotationItem::class); }
}