<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

/**
 * Class SupplierContact
 *
 * Represents a contact person for a supplier.
 *
 * @package App\Models\CRM
 */
class SupplierContact extends Model
{
    use HasUuids;
    use HasUuidRouteKey;
    use HasTenantAndAudit;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'supplier_id',
        'contact_name',
        'designation',
        'email',
        'phone',
        'is_primary',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_primary' => 'boolean',
    ];

    /**
     * Get the supplier that owns this contact.
     *
     * @return BelongsTo
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }
}