<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, HasOne};
use Illuminate\Database\Eloquent\SoftDeletes;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasNumbering,
    HasDocumentUpload, 
    HasStatusHistory, 
    Filterable,
    AuditTrait
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Country, Currency, Employee};
use App\Models\CRM\{Customer, CustomerQuotation};

class Job extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, HasDocumentUpload, HasStatusHistory, Filterable, AuditTrait;

    protected $fillable = [
        'tenant_id', 'branch_id', 'job_number', 'customer_id', 'customer_quotation_id',
        'service_type', 'job_title', 'description', 'origin_country_id',
        'destination_country_id', 'origin_address', 'destination_address',
        'shipment_mode', 'priority', 'assigned_employee_id', 'sales_person_id',
        'estimated_revenue', 'estimated_cost', 'currency_id', 'job_date',
        'expected_completion_date', 'actual_completion_date', 'status',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'job_date' => 'date',
        'expected_completion_date' => 'date',
        'actual_completion_date' => 'date',
        'estimated_revenue' => 'decimal:2',
        'estimated_cost' => 'decimal:2',
        'status' => 'string',
        'priority' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }
    public function customerQuotation(): BelongsTo { return $this->belongsTo(CustomerQuotation::class); }
    public function originCountry(): BelongsTo { return $this->belongsTo(Country::class, 'origin_country_id'); }
    public function destinationCountry(): BelongsTo { return $this->belongsTo(Country::class, 'destination_country_id'); }
    public function assignedEmployee(): BelongsTo { return $this->belongsTo(Employee::class, 'assigned_employee_id'); }
    public function salesPerson(): BelongsTo { return $this->belongsTo(Employee::class, 'sales_person_id'); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function assignments(): HasMany { return $this->hasMany(JobAssignment::class); }
    public function services(): HasMany { return $this->hasMany(JobService::class); }
    public function notes(): HasMany { return $this->hasMany(JobNote::class); }
    public function jobDocuments(): HasMany { return $this->hasMany(JobDocument::class); }
    public function closure(): HasOne { return $this->hasOne(JobClosure::class); }
    public function costs(): HasMany { return $this->hasMany(JobCost::class); }
    public function revenues(): HasMany { return $this->hasMany(JobRevenue::class); }
    public function checklists(): HasMany { return $this->hasMany(JobChecklist::class); }

    protected function getSequenceDocumentType(): string { return 'job'; }
    
    public function scopeActive(Builder $q): Builder { return $q->whereIn('status', ['open', 'in_progress']); }
    public function scopeForCustomer(Builder $q, string $customerId): Builder { return $q->where('customer_id', $customerId); }


    public function purchaseRequests(): HasMany { 
     return $this->hasMany(\App\Models\Procurement\PurchaseRequest::class); 
    }

    public function purchaseOrders(): HasMany { 
        return $this->hasMany(\App\Models\Procurement\PurchaseOrder::class); 
    }

 
    public function getTotalProcurementCostAttribute(): float {
        return $this->purchaseOrders()->sum('total_amount');
    }

    public function getTotalProcurementCountAttribute(): int {
        return $this->purchaseOrders()->count();
    }
    

}