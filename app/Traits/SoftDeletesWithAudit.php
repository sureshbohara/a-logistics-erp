<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;

trait SoftDeletesWithAudit
{
    use SoftDeletes;

    protected static function bootSoftDeletesWithAudit(): void
    {
        static::deleting(function ($model) {
            if (in_array('deleted_by', $model->getFillable(), true) && Auth::check()) {
                $model->deleted_by = Auth::id();
                $model->saveQuietly();
            }
        });

        static::restoring(function ($model) {
            if (in_array('deleted_by', $model->getFillable(), true)) {
                $model->deleted_by = null;
            }
        });
    }

    public function deleter()
    {
        return $this->belongsTo(\App\Models\Auth\User::class, 'deleted_by');
    }
}