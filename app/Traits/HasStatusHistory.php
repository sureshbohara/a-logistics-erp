<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

trait HasStatusHistory
{
    protected static function bootHasStatusHistory(): void
    {
        static::updated(function ($model) {
            $field = $model->statusField();
            if ($model->wasChanged($field)) {
                $model->recordStatusChange(
                    $model->getOriginal($field),
                    $model->getAttribute($field)
                );
            }
        });
    }

    protected function statusField(): string
    {
        return method_exists($this, 'getStatusField') ? $this->getStatusField() : 'status';
    }

    protected function statusHistoryModel(): string
    {
        return method_exists($this, 'getStatusHistoryModel')
            ? $this->getStatusHistoryModel()
            : \App\Models\Jobs\JobStatusHistory::class;
    }

    protected function statusHistoryForeignKey(): string
    {
        return method_exists($this, 'getStatusHistoryForeignKey')
            ? $this->getStatusHistoryForeignKey()
            : 'job_id';
    }

    public function recordStatusChange(?string $old, string $new, ?string $remarks = null): void
    {
        $history = $this->statusHistoryModel();
        $history::create([
            'tenant_id'       => $this->tenant_id ?? Auth::user()?->tenant_id,
            $this->statusHistoryForeignKey() => $this->getKey(),
            'previous_status' => $old,
            'new_status'      => $new,
            'changed_by'      => Auth::id(),
            'remarks'         => $remarks,
            'changed_at'      => now(),
        ]);
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany($this->statusHistoryModel(), $this->statusHistoryForeignKey())
            ->latest('changed_at');
    }

    public function getCurrentStatus(): ?string
    {
        return $this->getAttribute($this->statusField());
    }

    public function hasStatus(string $status): bool
    {
        return $this->getCurrentStatus() === $status;
    }

    public function hasAnyStatus(array $statuses): bool
    {
        return in_array($this->getCurrentStatus(), $statuses, true);
    }
}