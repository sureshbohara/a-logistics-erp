<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class ChartOfAccount extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'parent_id', 'account_code', 'account_name', 'account_type',
        'account_group', 'is_group', 'is_bank_account', 'is_active',
        'opening_balance','current_balance', 'opening_balance_type', 'description',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'is_group' => 'boolean',
        'is_bank_account' => 'boolean',
        'is_active' => 'boolean',
        'opening_balance' => 'decimal:2',
        'current_balance' => 'decimal:2',
        'account_type' => 'string',
        'account_group' => 'string',
        'opening_balance_type' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function parent(): BelongsTo { return $this->belongsTo(ChartOfAccount::class, 'parent_id'); }

    public function children(): HasMany { return $this->hasMany(ChartOfAccount::class, 'parent_id'); }

    public function journalLines(): HasMany { return $this->hasMany(JournalEntryLine::class, 'account_id'); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    public function scopeByType(Builder $q, string $type): Builder { return $q->where('account_type', $type); }
    
}