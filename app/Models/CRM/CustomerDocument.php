<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;

/**
 * Class CustomerDocument
 *
 * Represents a document attached to a customer (e.g., PAN, VAT, contract).
 *
 * @package App\Models\CRM
 */
class CustomerDocument extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'customer_id',
        'document_type',
        'document_number',
        'file_key',
        'expiry_date',
        'uploaded_at',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'expiry_date' => 'date',
        'uploaded_at' => 'datetime',
    ];

    /**
     * Get the customer that owns this document.
     *
     * @return BelongsTo
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}