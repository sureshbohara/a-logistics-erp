<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class ShipmentDocument extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'document_type', 'document_number',
        'document_name', 'file_key', 'file_size', 'mime_type', 'issue_date',
        'expiry_date', 'uploaded_by', 'uploaded_at', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'issue_date' => 'date',
        'expiry_date' => 'date',
        'uploaded_at' => 'datetime',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }

    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
    
}