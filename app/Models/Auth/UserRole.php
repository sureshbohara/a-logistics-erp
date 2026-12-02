<?php

namespace App\Models\Auth;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserRole extends Model
{
    
    protected $primaryKey = ['user_id', 'role_id'];
    public $incrementing = false;

    protected $fillable = [
        'user_id', 
        'role_id', 
        'branch_id', 
        'department_id', 
        'assigned_by', 
        'assigned_at'
    ];
    
    protected $casts = [
        'assigned_at' => 'datetime'
    ];

    public function user(): BelongsTo 
    { 
        return $this->belongsTo(User::class); 
    }

    public function role(): BelongsTo 
    { 
        return $this->belongsTo(Role::class); 
    }

    public function branch(): BelongsTo 
    { 
        return $this->belongsTo(\App\Models\Organization\Branch::class); 
    }

    public function department(): BelongsTo 
    { 
        return $this->belongsTo(\App\Models\Organization\Department::class); 
    }

    public function assignedBy(): BelongsTo 
    { 
        return $this->belongsTo(User::class, 'assigned_by'); 
    }
}