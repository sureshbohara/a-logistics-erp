<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

abstract class BaseService
{
    /**
     * The model class this service manages.
     */
    abstract protected function model(): string;

    /**
     * Fields allowed for search.
     */
    protected array $searchable = [];

    /**
     * Fields allowed for filters.
     */
    protected array $filterable = [];

    /**
     * Relations to eager load.
     */
    protected array $relations = [];

  
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

 
    protected string $statusColumn = 'status';


    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

     
        if (!empty($filters['search']) && !empty($this->searchable)) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                foreach ($this->searchable as $field) {
                    $q->orWhere($field, 'like', "%{$search}%");
                }
            });
        }

      
        foreach ($this->filterable as $field) {
            if (isset($filters[$field]) && $filters[$field] !== '' && $filters[$field] !== null) {
                $query->where($field, $filters[$field]);
            }
        }

   
        $allowedSorts = array_merge($this->searchable, $this->filterable, ['created_at', 'updated_at', 'id']);
        $sort = in_array($filters['sort'] ?? '', $allowedSorts) ? $filters['sort'] : $this->defaultSort;
        
        $direction = strtolower($filters['direction'] ?? $this->defaultDirection);
        $direction = in_array($direction, ['asc', 'desc']) ? $direction : $this->defaultDirection;

        $query->orderBy($sort, $direction);

        return $query->paginate($perPage)->withQueryString();
    }

   
    public function find(string $id): Model
    {
        return $this->query()->findOrFail($id);
    }

 
    public function create(array $data): Model
    {
        return DB::transaction(fn () => $this->model()::create($data));
    }

 
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $model->update($data);
            return $model->refresh();
        });
    }

    public function delete(Model $model): bool
    {
        //return DB::transaction(fn () => $model->delete());
        return DB::transaction(fn () => (bool) $model->delete());
    }

  
    public function updateStatus(Model $model, mixed $statusValue): Model
    {

        $value = ($this->statusColumn === 'is_active') 
            ? (bool) $statusValue 
            : $statusValue;

        $model->update([$this->statusColumn => $value]);
        
        return $model->refresh();
    }

   
    protected function query(): Builder
    {
        return $this->model()::query()->with($this->relations);
    }
}