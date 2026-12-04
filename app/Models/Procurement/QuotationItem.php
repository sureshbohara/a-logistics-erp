<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};


class QuotationItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $table = 'supplier_quotation_items';

        protected $fillable = [
        'tenant_id',
        'quotation_id',
        'request_item_id',
        'item_name',
        'description',
        'quantity',
        'unit',
        'unit_price',
        'discount',
        'tax_rate',
        'tax_amount',
        'total_amount',
        'remarks',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'unit_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(
            SupplierQuotation::class,
            'quotation_id'
        );
    }

    public function requestItem(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseRequestItem::class,
            'request_item_id'
        );
    }
}