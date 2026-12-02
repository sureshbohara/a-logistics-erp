<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BackupCode extends Model
{
    use HasUuids;

    protected $fillable = ['user_id', 'code_hash', 'used_at'];

    protected $casts = ['used_at' => 'datetime'];

    protected $hidden = ['code_hash'];


    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    
}