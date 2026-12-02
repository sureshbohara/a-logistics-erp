<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait Filterable
{
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        $allowed = $this->filterable ?? [];

        foreach ($filters as $field => $value) {
            if ($value === null || $value === '' || !in_array($field, $allowed, true)) {
                continue;
            }

            if (is_array($value)) {
                $query->whereIn($field, $value);
            } elseif (str_contains($field, '.')) {
                [$relation, $relField] = explode('.', $field, 2);
                $query->whereHas($relation, fn (Builder $q) => $q->where($relField, $value));
            } else {
                $query->where($field, $value);
            }
        }
        return $query;
    }

    public function scopeSearch(Builder $query, ?string $term, ?array $columns = null): Builder
    {
        if (!$term) {
            return $query;
        }
        $columns = $columns ?? ($this->searchable ?? []);
        return $query->where(function (Builder $q) use ($term, $columns) {
            foreach ($columns as $col) {
                $q->orWhere($col, 'like', "%{$term}%");
            }
        });
    }

    public function scopeSortBy(Builder $query, ?string $sort, ?string $direction = 'asc'): Builder
    {
        if (!$sort) {
            return $query->latest();
        }
        $allowed = $this->sortable ?? [];
        if (!empty($allowed) && !in_array($sort, $allowed, true)) {
            return $query->latest();
        }
        return $query->orderBy($sort, in_array($direction, ['asc', 'desc']) ? $direction : 'asc');
    }
}