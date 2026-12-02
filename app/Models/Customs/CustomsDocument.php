<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\User;

class CustomsDocument extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'document_type', 'document_number',
        'file_key', 'issue_date', 'expiry_date', 'verification_status',
        'verified_by', 'verified_at', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'expiry_date' => 'date',
        'verified_at' => 'datetime',
        'verification_status' => 'string',
    ];

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function verifiedBy(): BelongsTo { return $this->belongsTo(User::class, 'verified_by'); }
}