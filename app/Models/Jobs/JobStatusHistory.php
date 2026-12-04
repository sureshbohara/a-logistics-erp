<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\{Tenant, User};


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};
class JobStatusHistory extends Model
{

     use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    public $timestamps = false;

    protected $fillable = [
        'tenant_id', 'job_id', 'previous_status', 'new_status',
        'changed_by', 'remarks', 'changed_at',
    ];

    protected $casts = ['changed_at' => 'datetime'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function changedBy(): BelongsTo { return $this->belongsTo(User::class, 'changed_by'); }

    
}