<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoginHistory extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id', 'email_attempted', 'ip_address', 'user_agent',
        'login_status', 'failure_reason',
    ];

    protected $casts = ['login_status' => 'string'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }


    public function scopeSuccessful(Builder $q): Builder { return $q->where('login_status', 'success'); }

    public function scopeFailed(Builder $q): Builder { return $q->where('login_status', 'failed'); }
    
}