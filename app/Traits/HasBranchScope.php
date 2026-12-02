<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

trait HasBranchScope
{
    public function scopeForBranch(Builder $query, string $branchId): Builder
    {
        return $query->where('branch_id', $branchId);
    }

    public function scopeCurrentBranch(Builder $query): Builder
    {
        $branchId = Auth::user()?->userRoles()->value('branch_id');
        return $branchId ? $query->where('branch_id', $branchId) : $query;
    }
}