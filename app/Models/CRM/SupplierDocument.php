<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class SupplierDocument extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = ['tenant_id', 'supplier_id', 'document_type', 'document_number', 'file_key', 'expiry_date', 'uploaded_at', 'created_by', 'updated_by'];
    protected $casts = ['expiry_date' => 'date', 'uploaded_at' => 'datetime'];

    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }
}