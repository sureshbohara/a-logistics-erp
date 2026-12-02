<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\Tenant;

class Setting extends Model
{
    use HasUuids;

    protected $fillable = ['tenant_id', 'group', 'key', 'value', 'type', 'is_public', 'created_by', 'updated_by'];

    protected $casts = ['is_public' => 'boolean'];


    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    
}