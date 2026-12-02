<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};
use App\Traits\HasTenantAndAudit;

class BranchTransferItem extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'branch_transfer_id', 'item_type', 'item_id',
        'item_name', 'quantity', 'unit', 'unit_value', 'total_value',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = ['quantity' => 'decimal:3', 'unit_value' => 'decimal:2', 'total_value' => 'decimal:2'];

    public function branchTransfer(): BelongsTo { return $this->belongsTo(BranchTransfer::class); }

    public function item(): MorphTo { return $this->morphTo(null, 'item_type', 'item_id'); }
    
}