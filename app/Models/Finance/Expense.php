<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;


use App\Traits\{
    HasUuidRouteKey,  
    HasTenantAndAudit,
    AuditTrait,
    HasNumbering, 
    HasApproval,
    HasCurrency,
    Filterable,
};

use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Currency, Department, Employee};
use App\Models\Jobs\Job;



class Expense extends Model
{
    
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit, AuditTrait;
    use HasNumbering, HasApproval, HasCurrency, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'expense_number', 'employee_id', 'category_id',
        'job_id', 'department_id', 'expense_date', 'expense_type', 'description',
        'amount', 'currency_id', 'exchange_rate', 'base_amount', 'status',
        'approved_by', 'approved_at', 'approval_remarks', 'payment_id',
        'paid_at', 'receipt_file_key', 'journal_entry_id', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'expense_date' => 'date',
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'approved_at' => 'datetime',
        'paid_at' => 'datetime',
        'status' => 'string',
        'expense_type' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function category(): BelongsTo { return $this->belongsTo(ExpenseCategory::class, 'category_id'); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }

    public function payment(): BelongsTo { return $this->belongsTo(Payment::class); }

    public function journalEntry(): BelongsTo { return $this->belongsTo(JournalEntry::class); }

    public function items(): HasMany { return $this->hasMany(ExpenseItem::class); }

    protected function getSequenceDocumentType(): string { return 'expense'; }

    protected function getApprovalDocumentType(): string { return 'Expense'; }

    public function scopePending(Builder $q): Builder { return $q->where('status', 'submitted'); }

    public function scopeForEmployee(Builder $q, string $employeeId): Builder { return $q->where('employee_id', $employeeId); }


    protected function getCustomAuditTags(): array
    {
        return ['Finance', 'Expense'];
    }
    
}