<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Traits\AuditTrait;
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};

class BankAccount extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, AuditTrait;

    protected $fillable = [
        'tenant_id', 'branch_id', 'bank_id', 'account_name', 'account_number',
        'account_type', 'currency_id', 'opening_balance', 'current_balance',
        'chart_of_account_id', 'is_default', 'is_active', 'iban',
        'branch_address', 'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'opening_balance' => 'decimal:2',
        'current_balance' => 'decimal:2',
        'is_default' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function bank(): BelongsTo { return $this->belongsTo(Bank::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function chartOfAccount(): BelongsTo { return $this->belongsTo(ChartOfAccount::class); }

    public function transactions(): HasMany { return $this->hasMany(BankTransaction::class); }

    public function reconciliations(): HasMany { return $this->hasMany(BankReconciliation::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    public function scopeDefault(Builder $q): Builder { return $q->where('is_default', true); }
    
}