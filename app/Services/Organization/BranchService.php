<?php

namespace App\Services\Organization;

use App\Models\Organization\{Branch, Employee};
use App\Models\Master\Country;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class BranchService extends BaseService
{
    protected array $searchable = ['branch_name', 'branch_code', 'phone', 'email'];
    protected array $filterable = ['status', 'branch_type', 'is_head_office'];
    protected array $relations  = ['manager'];

    protected function model(): string
    {
        return Branch::class;
    }


    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = Branch::query()->with($this->relations);

        // Search Logic
        if (!empty($filters['search'])) {
            $term = $filters['search'];
            $query->where(function($q) use ($term) {
                foreach ($this->searchable as $column) {
                    $q->orWhere($column, 'like', "%{$term}%");
                }
            });
        }

    
        foreach ($this->filterable as $filter) {
            if (isset($filters[$filter]) && $filters[$filter] !== '') {
                $query->where($filter, $filters[$filter]);
            }
        }

        $query->orderBy('branch_name', 'asc');

        return $query->paginate($perPage);
    }

    public function getDropdownData(): array
    {
        return [
            'managers' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->orderBy('first_name')
                ->get()
                ->map(fn($emp) => [
                    'value' => $emp->id,
                    'label' => trim("{$emp->first_name} {$emp->last_name}")
                ]),
            'countries' => Country::active()
                ->select('country_name')
                ->orderBy('country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => $c->country_name,
                    'label' => $c->country_name
                ]),
        ];
    }
}