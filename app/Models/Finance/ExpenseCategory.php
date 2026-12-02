<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class ExpenseCategory extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'parent_id', 'category_code', 'category_name',
        'description', 'expense_account_id', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function parent(): BelongsTo { return $this->belongsTo(ExpenseCategory::class, 'parent_id'); }

    public function children(): HasMany { return $this->hasMany(ExpenseCategory::class, 'parent_id'); }

    public function expenseAccount(): BelongsTo { return $this->belongsTo(ChartOfAccount::class, 'expense_account_id'); }

    public function expenses(): HasMany { return $this->hasMany(Expense::class, 'category_id'); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
}