<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\{HasTenantAndAudit, HasNumbering, HasApproval};
use App\Models\Auth\{Tenant, User};

class BranchTransfer extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, HasNumbering, HasApproval;

    protected $fillable = [
        'tenant_id', 'transfer_number', 'from_branch_id', 'to_branch_id',
        'transfer_type', 'transfer_date', 'expected_arrival_date', 'received_date',
        'status', 'requested_by', 'approved_by', 'approved_at', 'received_by',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'transfer_date' => 'date',
        'expected_arrival_date' => 'date',
        'received_date' => 'date',
        'approved_at' => 'datetime',
        'status' => 'string',
        'transfer_type' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function fromBranch(): BelongsTo { return $this->belongsTo(Branch::class, 'from_branch_id'); }

    public function toBranch(): BelongsTo { return $this->belongsTo(Branch::class, 'to_branch_id'); }

    public function requestedBy(): BelongsTo { return $this->belongsTo(User::class, 'requested_by'); }

    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }

    public function receivedBy(): BelongsTo { return $this->belongsTo(User::class, 'received_by'); }

    public function items(): HasMany { return $this->hasMany(BranchTransferItem::class); }

    protected function getSequenceDocumentType(): string { return 'branch_transfer'; }

    protected function getApprovalDocumentType(): string { return 'BranchTransfer'; }


    public function scopePending(Builder $q): Builder { return $q->where('status', 'pending_approval'); }

    
}