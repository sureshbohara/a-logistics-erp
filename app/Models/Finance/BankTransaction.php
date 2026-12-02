<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class BankTransaction extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'bank_account_id', 'transaction_number', 'transaction_date',
        'transaction_type', 'amount', 'balance_after', 'reference_type',
        'reference_id', 'payment_method', 'cheque_number', 'cheque_date',
        'narration', 'reconciliation_status', 'reconciled_at', 'reconciled_by',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'transaction_date' => 'date',
        'amount' => 'decimal:2',
        'balance_after' => 'decimal:2',
        'cheque_date' => 'date',
        'reconciled_at' => 'datetime',
        'transaction_type' => 'string',
        'reconciliation_status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function bankAccount(): BelongsTo { return $this->belongsTo(BankAccount::class); }

    public function reconciledBy(): BelongsTo { return $this->belongsTo(User::class, 'reconciled_by'); }

    public function reference(): MorphTo { return $this->morphTo(null, 'reference_type', 'reference_id'); }


    public function scopePendingReconciliation(Builder $q): Builder { return $q->where('reconciliation_status', 'pending'); }

    public function scopeDeposit(Builder $q): Builder { return $q->whereIn('transaction_type', ['deposit', 'transfer_in', 'interest']); }

    public function scopeWithdrawal(Builder $q): Builder { return $q->whereIn('transaction_type', ['withdrawal', 'transfer_out', 'charge']); }
    
}