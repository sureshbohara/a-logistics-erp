<?php

namespace App\Models\Shipment;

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
use App\Models\Organization\{Branch, Country, Currency};
use App\Models\Master\Location;
use App\Models\CRM\Customer;
use App\Models\Jobs\Job;

class Shipment extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, HasDocumentUpload, HasStatusHistory, Filterable, AuditTrait;

    // ─────────────────────────────────────────────────────────────
    // Fillable Fields
    // ─────────────────────────────────────────────────────────────
    protected $fillable = [
        'tenant_id', 'branch_id', 'shipment_number', 'job_id', 'shipment_mode',
        'customer_id', 'shipper_name', 'shipper_contact', 'shipper_address',
        'consignee_name', 'consignee_contact', 'consignee_address',
        'origin_country_id', 'destination_country_id', 'origin_location_id',
        'destination_location_id', 'origin_location_name', 'destination_location_name',
        'cargo_description', 'total_packages', 'gross_weight', 'net_weight',
        'chargeable_weight', 'volume_cbm', 'incoterm', 'currency_id',
        'declared_value', 'estimated_departure', 'estimated_arrival',
        'actual_departure', 'actual_arrival', 'status', 'remarks',
        'created_by', 'updated_by',
    ];

    // ─────────────────────────────────────────────────────────────
    // Casts
    // ─────────────────────────────────────────────────────────────
    protected $casts = [
        'shipment_mode' => 'string',
        'total_packages' => 'integer',
        'gross_weight' => 'decimal:3',
        'net_weight' => 'decimal:3',
        'chargeable_weight' => 'decimal:3',
        'volume_cbm' => 'decimal:3',
        'declared_value' => 'decimal:2',
        'estimated_departure' => 'datetime',
        'estimated_arrival' => 'datetime',
        'actual_departure' => 'datetime',
        'actual_arrival' => 'datetime',
        'status' => 'string',
    ];

    protected $appends = ['route_display', 'weight_display', 'volume_display', 'status_label'];

    protected function getSequenceDocumentType(): string
    {
        return 'shipment';
    }

  
    protected function getStatusHistoryModel(): string
    {
        return \App\Models\Shipment\ShipmentStatusHistory::class;
    }

 
    protected function getStatusHistoryForeignKey(): string
    {
        return 'shipment_id';
    }

    // ─────────────────────────────────────────────────────────────
    // Relations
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

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function originCountry(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'origin_country_id');
    }

    public function destinationCountry(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'destination_country_id');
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

    public function routes(): HasMany
    {
        return $this->hasMany(ShipmentRoute::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(ShipmentBooking::class);
    }

    public function containers(): HasMany
    {
        return $this->hasMany(ShipmentContainer::class);
    }

    public function packages(): HasMany
    {
        return $this->hasMany(ShipmentPackage::class);
    }

    public function trackings(): HasMany
    {
        return $this->hasMany(ShipmentTracking::class);
    }

    public function shipmentDocuments(): HasMany
    {
        return $this->hasMany(ShipmentDocument::class);
    }

    public function airFreightDetail(): HasOne
    {
        return $this->hasOne(AirFreightDetail::class);
    }

    public function seaFreightDetail(): HasOne
    {
        return $this->hasOne(SeaFreightDetail::class);
    }

    public function landFreightDetail(): HasOne
    {
        return $this->hasOne(LandFreightDetail::class);
    }

    public function freightCosts(): HasMany
    {
        return $this->hasMany(FreightCost::class);
    }

    /**
     * Linked invoice (optional — if invoice module ready).
     */
    public function invoice(): HasOne
    {
        return $this->hasOne(\App\Models\Finance\Invoice::class, 'shipment_id');
    }

    // ─────────────────────────────────────────────────────────────
    // Scopes
    // ─────────────────────────────────────────────────────────────

    public function scopeDraft(Builder $q): Builder
    {
        return $q->where('status', 'draft');
    }

    public function scopeBooked(Builder $q): Builder
    {
        return $q->where('status', 'booked');
    }

    public function scopeInTransit(Builder $q): Builder
    {
        return $q->where('status', 'in_transit');
    }

    public function scopeArrived(Builder $q): Builder
    {
        return $q->where('status', 'arrived');
    }

    public function scopeDelivered(Builder $q): Builder
    {
        return $q->where('status', 'delivered');
    }

    public function scopeCancelled(Builder $q): Builder
    {
        return $q->where('status', 'cancelled');
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->whereNotIn('status', ['delivered', 'cancelled']);
    }

    public function scopeAir(Builder $q): Builder
    {
        return $q->where('shipment_mode', 'air');
    }

    public function scopeSea(Builder $q): Builder
    {
        return $q->where('shipment_mode', 'sea');
    }

    public function scopeLand(Builder $q): Builder
    {
        return $q->where('shipment_mode', 'land');
    }

    public function scopeMultimodal(Builder $q): Builder
    {
        return $q->where('shipment_mode', 'multimodal');
    }

    public function scopeDepartingToday(Builder $q): Builder
    {
        return $q->whereDate('estimated_departure', today());
    }

    public function scopeArrivingToday(Builder $q): Builder
    {
        return $q->whereDate('estimated_arrival', today());
    }

    public function scopeDelayed(Builder $q): Builder
    {
        return $q->where('estimated_arrival', '<', now())
                 ->whereNotIn('status', ['delivered', 'cancelled']);
    }

    public function scopeDepartingThisWeek(Builder $q): Builder
    {
        return $q->whereBetween('estimated_departure', [
            now()->startOfWeek(),
            now()->endOfWeek()
        ]);
    }

    public function scopeForCustomer(Builder $q, string $customerId): Builder
    {
        return $q->where('customer_id', $customerId);
    }

    public function scopeForJob(Builder $q, string $jobId): Builder
    {
        return $q->where('job_id', $jobId);
    }

    // ─────────────────────────────────────────────────────────────
    // Accessors
    // ─────────────────────────────────────────────────────────────

    public function getRouteDisplayAttribute(): string
    {
        $origin = $this->originLocation?->location_name ?? $this->origin_location_name ?? 'Not Set';
        $dest = $this->destinationLocation?->location_name ?? $this->destination_location_name ?? 'Not Set';

        return "{$origin} → {$dest}";
    }

    public function getWeightDisplayAttribute(): string
    {
        if (!$this->gross_weight) return 'N/A';
        return number_format($this->gross_weight, 2) . ' kg';
    }

    public function getVolumeDisplayAttribute(): string
    {
        if (!$this->volume_cbm) return 'N/A';
        return number_format($this->volume_cbm, 3) . ' CBM';
    }

    public function getContainerSummaryAttribute(): string
    {
        $count = $this->containers->count();
        if ($count === 0) return 'No containers';

        $types = $this->containers->groupBy('container_type')->map->count();
        $summary = $types->map(fn($c, $t) => "{$c}x{$t}")->implode(', ');

        return "{$count} container(s): {$summary}";
    }

    public function getTotalPackageCountAttribute(): int
    {
        return $this->containers->sum(fn($c) => $c->packages->count());
    }

    public function getDaysUntilDepartureAttribute(): ?int
    {
        if (!$this->estimated_departure) return null;
        return now()->diffInDays($this->estimated_departure, false);
    }

    public function getDaysUntilArrivalAttribute(): ?int
    {
        if (!$this->estimated_arrival) return null;
        return now()->diffInDays($this->estimated_arrival, false);
    }

    public function getIsDelayedAttribute(): bool
    {
        if (!$this->estimated_arrival) return false;
        if (in_array($this->status, ['delivered', 'cancelled'])) return false;

        return $this->estimated_arrival->isPast();
    }

    public function isActive(): bool
    {
        return !in_array($this->status, ['delivered', 'cancelled']);
    }

    public function canBeEdited(): bool
    {
        return in_array($this->status, ['draft', 'booked']);
    }

    public function isInTransit(): bool
    {
        return $this->status === 'in_transit';
    }

    public function isCompleted(): bool
    {
        return $this->status === 'delivered';
    }

    public function getStatusLabelAttribute(): string
    {
        $labels = [
            'draft' => 'Draft',
            'booked' => 'Booked',
            'in_transit' => 'In Transit',
            'arrived' => 'Arrived',
            'customs_hold' => 'Customs Hold',
            'delivered' => 'Delivered',
            'cancelled' => 'Cancelled',
        ];

        return $labels[$this->status] ?? ucfirst($this->status);
    }

    public function getModeLabelAttribute(): string
    {
        $labels = [
            'air' => 'Air Freight',
            'sea' => 'Sea Freight',
            'land' => 'Land Transport',
            'multimodal' => 'Multimodal',
        ];

        return $labels[$this->shipment_mode] ?? ucfirst($this->shipment_mode);
    }

    public function getDeclaredValueFormattedAttribute(): string
    {
        if (!$this->declared_value) return 'N/A';

        $currency = $this->currency?->code ?? 'USD';
        return $currency . ' ' . number_format($this->declared_value, 2);
    }

    public function getTransitDurationAttribute(): ?int
    {
        if (!$this->estimated_departure || !$this->estimated_arrival) {
            return null;
        }

        return $this->estimated_departure->diffInDays($this->estimated_arrival);
    }

    public function getShipperFullInfoAttribute(): string
    {
        $parts = array_filter([
            $this->shipper_name,
            $this->shipper_contact,
            $this->shipper_address,
        ]);

        return implode(' | ', $parts) ?: 'N/A';
    }

    public function getConsigneeFullInfoAttribute(): string
    {
        $parts = array_filter([
            $this->consignee_name,
            $this->consignee_contact,
            $this->consignee_address,
        ]);

        return implode(' | ', $parts) ?: 'N/A';
    }
}