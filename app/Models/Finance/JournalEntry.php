<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\{HasTenantAndAudit, HasNumbering,AuditTrait};
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Currency};

class JournalEntry extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, AuditTrait, HasNumbering;

    protected $fillable = [
        'tenant_id', 'branch_id', 'accounting_period_id', 'entry_number',
        'entry_date', 'reference_type', 'reference_id','entry_type','description',
        'currency_id', 'exchange_rate', 'total_debit', 'total_credit',
        'status', 'posted_by', 'posted_at', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'entry_date' => 'date',
        'exchange_rate' => 'decimal:6',
        'total_debit' => 'decimal:2',
        'total_credit' => 'decimal:2',
        'posted_at' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function accountingPeriod(): BelongsTo { return $this->belongsTo(AccountingPeriod::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function postedBy(): BelongsTo { return $this->belongsTo(User::class, 'posted_by'); }

    public function createdBy(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function lines(): HasMany { return $this->hasMany(JournalEntryLine::class); }
    


    public function getPostedByUserAttribute(){
        return $this->postedBy ?? $this->createdBy;
    }

    protected function getSequenceDocumentType(): string { return 'journal_entry'; }

    public function scopePosted(Builder $query): Builder{
        return $query->where('status', 'posted');
    }
}