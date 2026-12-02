<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class JobDocument extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'document_type', 'document_name', 'file_key',
        'file_size', 'mime_type', 'version', 'uploaded_by', 'uploaded_at',
        'created_by', 'updated_by',
    ];

    protected $casts = ['file_size' => 'integer', 'version' => 'integer', 'uploaded_at' => 'datetime'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }

    
}