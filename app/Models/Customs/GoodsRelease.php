<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class GoodsRelease extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'release_number', 'release_date',
        'released_by', 'received_by', 'received_by_contact',
        'received_by_id_type', 'received_by_id_number', 'remarks',
        'release_document_key', 'signature_file_key', 'created_by', 'updated_by',
    ];

    protected $casts = ['release_date' => 'date'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function releasedBy(): BelongsTo { return $this->belongsTo(User::class, 'released_by'); }
}