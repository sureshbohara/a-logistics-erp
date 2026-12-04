<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

use App\Models\Master\ChargeCode;
use App\Models\Master\TaxRate;
use App\Models\Inventory\InventoryItem;

class BillItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;


    protected $fillable = [
        'tenant_id',
        'bill_id',
        'item_type',
        'inventory_item_id',
        'charge_code_id',
        'item_name',
        'description',
        'quantity',
        'unit',
        'unit_price',
        'discount',
        'tax_id',
        'tax_rate',
        'tax_amount',
        'total',
        'sort_order',
        'created_by',
        'updated_by',
    ];


    protected $casts = [
        'quantity'   => 'decimal:3',
        'unit_price' => 'decimal:2',
        'discount'   => 'decimal:2',
        'tax_rate'   => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total'      => 'decimal:2',
        'sort_order' => 'integer',
    ];

    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }

 
    public function chargeCode(): BelongsTo
    {
        return $this->belongsTo(ChargeCode::class);
    }


    public function inventoryItem(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class);
    }


    public function tax(): BelongsTo
    {
        return $this->belongsTo(TaxRate::class, 'tax_id');
    }
}