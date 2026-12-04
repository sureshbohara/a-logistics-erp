<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, HasOne};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasNumbering,
    HasApproval,
    HasCurrency,
    Filterable,
    AuditTrait
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Country, Employee};
use App\Models\CRM\Customer;
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;

class CustomsCase extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, HasApproval, HasCurrency, Filterable, AuditTrait;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'case_number',
        'job_id',
        'shipment_id',
        'customer_id',
        'declaration_number',
        'declaration_type',
        'customs_office',
        'country_id',
        'arrival_date',
        'declaration_date',
        'clearance_date',
        'status',
        'assigned_employee_id',
        'remarks',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'arrival_date'     => 'date',
        'declaration_date' => 'date',
        'clearance_date'   => 'date',
        'declaration_type' => 'string',
        'status'           => 'string',
    ];

    // ─────────────────────────────────────────────────────────────
    // Relationships
    // ─────────────────────────────────────────────────────────────

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class);
    }

    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function assignedEmployee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_employee_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(CustomsItem::class);
    }

    public function customsDocuments(): HasMany
    {
        return $this->hasMany(CustomsDocument::class);
    }

    public function declarations(): HasMany
    {
        return $this->hasMany(CustomsDeclaration::class);
    }

    public function dutyTaxes(): HasMany
    {
        return $this->hasMany(CustomsDutyTax::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(CustomsPayment::class);
    }

    public function release(): HasOne
    {
        return $this->hasOne(GoodsRelease::class);
    }

    // ─────────────────────────────────────────────────────────────
    // Trait Methods
    // ─────────────────────────────────────────────────────────────

    protected function getSequenceDocumentType(): string
    {
        return 'customs_case';
    }

    protected function getApprovalDocumentType(): string
    {
        return 'CustomsCase';
    }

    // ─────────────────────────────────────────────────────────────
    // Scopes
    // ─────────────────────────────────────────────────────────────

    public function scopeActive(Builder $q): Builder
    {
        return $q->whereNotIn('status', ['cleared', 'released', 'cancelled']);
    }

    // ─────────────────────────────────────────────────────────────
    // Accessors
    // ─────────────────────────────────────────────────────────────

    public function getStatusLabelAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->status));
    }
}