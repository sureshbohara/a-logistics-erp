<?php

namespace App\Traits;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

trait AuditTrait
{
    protected static function bootAuditTrait(): void
    {
        static::created(fn (Model $m) => $m->writeAudit('created', null, $m->toArray()));
        static::updated(function (Model $m) {
            $old = array_intersect_key($m->getOriginal(), $m->getDirty());
            $new = $m->getDirty();
            if (!empty($old) || !empty($new)) {
                $m->writeAudit('updated', $old, $new);
            }
        });
        static::deleted(fn (Model $m) => $m->writeAudit('deleted', $m->toArray(), null));
        // static::restored(fn (Model $m) => $m->writeAudit('restored', null, $m->toArray()));
    }

    public function writeAudit(string $event, ?array $old, ?array $new, ?string $description = null): void
    {
        AuditLog::create([
            'tenant_id'    => $this->tenant_id ?? Auth::user()?->tenant_id,
            'user_id'      => Auth::id(),
            'subject_type' => get_class($this),
            'subject_id'   => $this->getKey(),
            'event'        => $event,
            'old_values'   => $old,
            'new_values'   => $new,
            'ip_address'   => request()?->ip(),
            'user_agent'   => request()?->userAgent(),
            'url'          => request()?->fullUrl(),
            'method'       => request()?->method(),
            'description'  => $description,
            'tags'         => $this->auditTags($event),
            'metadata'     => $this->auditMetadata($event),
        ]);
    }

    public function auditLog(string $event, ?array $old, ?array $new, ?string $description = null): void
    {
        $this->writeAudit($event, $old, $new, $description);
    }

    protected function auditTags(string $event): array
    {
        $tags = [class_basename($this), $event];
        if (method_exists($this, 'getCustomAuditTags')) {
            $tags = array_merge($tags, $this->getCustomAuditTags());
        }
        return $tags;
    }

    protected function auditMetadata(string $event): array
    {
        $metadata = [];
        if (isset($this->branch_id)) {
            $metadata['branch_id'] = $this->branch_id;
        }
        if (method_exists($this, 'getCustomAuditMetadata')) {
            $metadata = array_merge($metadata, $this->getCustomAuditMetadata());
        }
        return $metadata;
    }

    public function auditHistory()
    {
        return $this->morphMany(AuditLog::class, 'auditable')->latest();
    }

    public function getAuditHistory(string $event, int $limit = 50)
    {
        return $this->auditHistory()->where('event', $event)->limit($limit)->get();
    }
}