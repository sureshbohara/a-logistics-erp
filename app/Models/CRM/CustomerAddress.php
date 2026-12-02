<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Country;

class CustomerAddress extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customer_id', 'address_type', 'address_line1', 'address_line2',
        'city', 'province', 'country_id', 'postal_code', 'is_default', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_default' => 'boolean'];

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }

    public function country(): BelongsTo { return $this->belongsTo(Country::class); }
    
}