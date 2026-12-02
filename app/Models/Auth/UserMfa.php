<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserMfa extends Model
{
    use HasUuids;

    protected $table = 'user_mfas';
    protected $fillable = ['user_id', 'encrypted_secret', 'is_enabled', 'enabled_at'];

    protected $casts = ['is_enabled' => 'boolean', 'enabled_at' => 'datetime'];

    protected $hidden = ['encrypted_secret'];


    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    
}