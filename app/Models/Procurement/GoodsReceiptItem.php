<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};


class GoodsReceiptItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'goods_receipt_id', 'purchase_order_item_id',
        'ordered_quantity', 'received_quantity', 'accepted_quantity',
        'rejected_quantity', 'batch_number', 'expiry_date', 'remarks',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'ordered_quantity' => 'decimal:3',
        'received_quantity' => 'decimal:3',
        'accepted_quantity' => 'decimal:3',
        'rejected_quantity' => 'decimal:3',
        'expiry_date' => 'date',
    ];

    public function goodsReceipt(): BelongsTo { return $this->belongsTo(GoodsReceipt::class); }


    public function purchaseOrderItem(): BelongsTo { return $this->belongsTo(PurchaseOrderItem::class); }

    
}