<?php

namespace App\Models\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class Warehouse extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = ['tenant_id', 'name', 'location', 'manager_id', 'is_active', 'created_by', 'updated_by'];
    protected $casts = ['is_active' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function manager(): BelongsTo { return $this->belongsTo(User::class, 'manager_id'); }
    public function items(): HasMany { return $this->hasMany(InventoryItem::class); }
    public function transactions(): HasMany { return $this->hasMany(InventoryTransaction::class); }
}