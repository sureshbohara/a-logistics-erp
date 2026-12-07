<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{HasUuidRouteKey, HasTenantAndAudit, HasNumbering};

use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;


class EmployeeLoan extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasUuidRouteKey;
    use HasTenantAndAudit;
    use HasNumbering;


    protected $fillable = [
        'tenant_id',
        'employee_id',
        'loan_number',
        'loan_type',
        'principal_amount',
        'interest_rate',
        'installment_count',
        'installment_amount',
        'paid_amount',
        'remaining_amount',
        'start_date',
        'end_date',
        'status',
        'reason',
        'created_by',
        'updated_by',
    ];

 
    protected $casts = [
        'principal_amount'   => 'decimal:2',
        'interest_rate'      => 'decimal:2',
        'installment_count'  => 'integer',
        'installment_amount' => 'decimal:2',
        'paid_amount'        => 'decimal:2',
        'remaining_amount'   => 'decimal:2',
        'start_date'         => 'date',
        'end_date'           => 'date',
        'status'             => 'string',
        'loan_type'          => 'string',
    ];

  
    protected function getSequenceDocumentType(): string
    {
        return 'employee_loan';
    }

  
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

  
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

 
    public function installments(): HasMany
    {
        return $this->hasMany(EmployeeLoanInstallment::class);
    }
}
