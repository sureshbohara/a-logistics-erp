<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Master\{ChargeCode, TaxRate};
use App\Models\Inventory\InventoryItem;
class InvoiceItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'invoice_id', 'charge_code_id', 'item_name', 'description',
        'quantity', 'unit', 'unit_price', 'discount', 'tax_id', 'tax_rate',
        'tax_amount', 'total', 'sort_order', 'created_by', 'updated_by',
         'item_type','inventory_item_id',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'unit_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total' => 'decimal:2',
        'sort_order' => 'integer',
    ];

    public function invoice(): BelongsTo { return $this->belongsTo(Invoice::class); }

    public function chargeCode(): BelongsTo { return $this->belongsTo(ChargeCode::class); }

    public function tax(): BelongsTo { return $this->belongsTo(TaxRate::class, 'tax_id'); }


    public function inventoryItem(): BelongsTo { 
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id'); 
    }
    
}