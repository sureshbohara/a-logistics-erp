<?php

namespace App\Traits;

use App\Models\Notification\ActivityLog;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Facades\Auth;

trait HasActivityLog
{
    public function activities(): MorphMany
    {
        return $this->morphMany(ActivityLog::class, 'subject')->latest();
    }

    public function logActivity(string $event, ?string $description = null, array $meta = []): ActivityLog
    {
        return $this->activities()->create([
            'tenant_id'   => $this->tenant_id ?? Auth::user()?->tenant_id,
            'user_id'     => Auth::id(),
            'event'       => $event,
            'description' => $description,
            'metadata'    => $meta,
            'ip_address'  => request()?->ip(),
            'user_agent'  => request()?->userAgent(),
            'url'         => request()?->fullUrl(),
            'method'      => request()?->method(),
        ]);
    }
}