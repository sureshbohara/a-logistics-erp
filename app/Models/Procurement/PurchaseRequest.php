<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\{HasTenantAndAudit, HasNumbering, HasApproval,AuditTrait};
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Currency, Department};
use App\Models\Jobs\Job;

class PurchaseRequest extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, AuditTrait, HasNumbering, HasApproval;

    protected $fillable = [
        'tenant_id', 'branch_id', 'request_number', 'job_id', 'department_id',
        'requested_by', 'request_date', 'required_date', 'priority', 'purpose',
        'estimated_amount', 'currency_id', 'status', 'approved_by', 'approved_at',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'request_date' => 'date',
        'required_date' => 'date',
        'estimated_amount' => 'decimal:2',
        'approved_at' => 'datetime',
        'status' => 'string',
        'priority' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }




    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }


    public function requestedBy(): BelongsTo { return $this->belongsTo(User::class, 'requested_by', 'id');}

    public function items(): HasMany { return $this->hasMany(PurchaseRequestItem::class, 'request_id'); }


    protected function getSequenceDocumentType(): string { return 'purchase_request'; }

    protected function getApprovalDocumentType(): string { return 'PurchaseRequest'; }

    public function scopePending(Builder $q): Builder { return $q->where('status', 'pending'); }
    
}