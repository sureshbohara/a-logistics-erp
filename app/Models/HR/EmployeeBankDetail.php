<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;
use App\Models\Finance\{Bank, BankAccount};

class EmployeeBankDetail extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'employee_id', 'bank_account_id', 'account_name',
        'account_number', 'bank_id', 'branch_name', 'ifsc_code',
        'is_primary', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_primary' => 'boolean', 'is_active' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function bank(): BelongsTo { return $this->belongsTo(Bank::class); }

    public function bankAccount(): BelongsTo { return $this->belongsTo(BankAccount::class); }

    
}