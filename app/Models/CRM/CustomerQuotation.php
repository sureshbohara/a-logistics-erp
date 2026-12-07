<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasNumbering,
    CalculatesTotals,
    HasActiveScope,
    Filterable,
    AuditTrait
};

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\Organization\Employee;
use App\Models\Master\Location;
use App\Models\Master\PaymentTerm;
use App\Models\Jobs\Job;


class CustomerQuotation extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasNumbering;
    use CalculatesTotals;
    use HasActiveScope;
    use Filterable;
    use AuditTrait;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'quotation_number',
        'customer_id',
        'lead_id',
        'service_type',
        'shipment_mode',
        'origin_location_id',
        'destination_location_id',
        'incoterm',
        'cargo_description',
        'gross_weight',
        'volume_cbm',
        'quotation_date',
        'valid_until',
        'currency_id',
        'exchange_rate',
        'subtotal',
        'tax_amount',
        'discount_amount',
        'total_amount',
        'payment_term_id',
        'sales_person_id',
        'status',
        'converted_job_id',
        'terms',
        'remarks',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'quotation_date'   => 'date',
        'valid_until'      => 'date',
        'exchange_rate'    => 'decimal:6',
        'gross_weight'     => 'decimal:3',
        'volume_cbm'       => 'decimal:3',
        'subtotal'         => 'decimal:2',
        'tax_amount'       => 'decimal:2',
        'discount_amount'  => 'decimal:2',
        'total_amount'     => 'decimal:2',
        'status'           => 'string',
        'shipment_mode'    => 'string',
    ];

  
    protected array $filterable = [
        'status',
        'customer_id',
        'sales_person_id',
        'branch_id',
    ];

    protected array $searchable = [
        'quotation_number',
    ];

   
    protected function getSequenceDocumentType(): string
    {
        return 'customer_quotation';
    }

  
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

  
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

  
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

  
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

  
    public function originLocation(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'origin_location_id');
    }

   
    public function destinationLocation(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'destination_location_id');
    }

  
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

  
    public function paymentTerm(): BelongsTo
    {
        return $this->belongsTo(PaymentTerm::class);
    }

  
    public function salesPerson(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'sales_person_id');
    }

   
    public function convertedJob(): BelongsTo
    {
        return $this->belongsTo(Job::class, 'converted_job_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(CustomerQuotationItem::class, 'quotation_id');
    }

   
    public function scopeDraft(Builder $q): Builder
    {
        return $q->where('status', 'draft');
    }

  
    public function scopeConverted(Builder $q): Builder
    {
        return $q->whereNotNull('converted_job_id');
    }
}