<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{HasUuidRouteKey, HasTenantAndAudit, HasNumbering};

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Finance\JournalEntry;


class PayrollRun extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasUuidRouteKey;
    use HasTenantAndAudit;
    use HasNumbering;

  
    protected $fillable = [
        'tenant_id',
        'branch_id',
        'payroll_number',
        'month',
        'year',
        'payment_date',
        'total_gross',
        'total_deduction',
        'total_net',
        'status',
        'journal_entry_id',
        'remarks',
        'created_by',
        'updated_by',
    ];

 
    protected $casts = [
        'month'           => 'integer',
        'year'            => 'integer',
        'payment_date'    => 'date',
        'total_gross'     => 'decimal:2',
        'total_deduction' => 'decimal:2',
        'total_net'       => 'decimal:2',
        'status'          => 'string',
    ];

  
    protected function getSequenceDocumentType(): string
    {
        return 'payroll_run';
    }

   
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

  
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

 
    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }

  
    public function items(): HasMany
    {
        return $this->hasMany(PayrollItem::class);
    }

 
    public function getMonthNameAttribute(): string
    {
        return date('F', mktime(0, 0, 0, $this->month, 1));
    }
}