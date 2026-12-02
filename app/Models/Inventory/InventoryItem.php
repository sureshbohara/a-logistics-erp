<?php

namespace App\Models\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class InventoryItem extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'warehouse_id', 'item_name', 'item_code', 'category', 
        'unit', 'current_stock', 'minimum_stock', 'cost_price', 'is_active', 'created_by', 'updated_by'
    ];

    protected $casts = [
        'current_stock' => 'decimal:3',
        'minimum_stock' => 'decimal:3',
        'cost_price' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function warehouse(): BelongsTo { return $this->belongsTo(Warehouse::class); }
    public function transactions(): HasMany { return $this->hasMany(InventoryTransaction::class); }
}