<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

trait HasTenantAndAudit
{
    protected static function bootHasTenantAndAudit(): void
    {
        static::creating(function (Model $model) {
            if (!Auth::check()) {
                return;
            }

            $user = Auth::user();
            $fillable = $model->getFillable();

            if (in_array('created_by', $fillable, true) && empty($model->created_by)) {
                $model->created_by = $user->id;
            }
            if (in_array('updated_by', $fillable, true) && empty($model->updated_by)) {
                $model->updated_by = $user->id;
            }
            if (in_array('tenant_id', $fillable, true) && empty($model->tenant_id) && isset($user->tenant_id)) {
                $model->tenant_id = $user->tenant_id;
            }
        });

        static::updating(function (Model $model) {
            if (Auth::check() && in_array('updated_by', $model->getFillable(), true)) {
                $model->updated_by = Auth::id();
            }
        });

        static::addGlobalScope('tenant_isolation', function (Builder $builder) {
            $model = $builder->getModel();
            if (Auth::check() && Auth::user()->tenant_id
                && in_array('tenant_id', $model->getFillable(), true)) {
                $builder->where($model->getTable() . '.tenant_id', Auth::user()->tenant_id);
            }
        });
    }

    public function scopeWithoutTenantIsolation(Builder $query): Builder
    {
        return $query->withoutGlobalScope('tenant_isolation');
    }

    public function scopeForTenant(Builder $query, string $tenantId): Builder
    {
        return $query->withoutGlobalScope('tenant_isolation')
            ->where($this->getTable() . '.tenant_id', $tenantId);
    }

    public function creator()
    {
        return $this->belongsTo(\App\Models\Auth\User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(\App\Models\Auth\User::class, 'updated_by');
    }

    public function belongsToCurrentTenant(): bool
    {
        if (!Auth::check() || !Auth::user()->tenant_id) {
            return true;
        }
        return $this->tenant_id === Auth::user()->tenant_id;
    }
}