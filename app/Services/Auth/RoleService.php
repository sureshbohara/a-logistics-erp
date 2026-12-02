<?php

namespace App\Services\Auth;

use App\Models\Auth\Role;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class RoleService extends BaseService
{
    protected array $searchable = ['role_name', 'role_code'];
    protected array $filterable = ['is_active', 'tenant_id'];
    protected array $relations = ['tenant', 'permissions'];

    protected function model(): string
    {
        return Role::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        $permissions = $data['permissions'] ?? [];
        unset($data['permissions']); 

        $role = parent::create($data);
        
        if (!empty($permissions)) {
            $role->permissions()->sync($permissions);
        }
        
        return $role;
    }

    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
    {
        $permissions = $data['permissions'] ?? null;
        unset($data['permissions']);

        $role = parent::update($model, $data);
        
        if ($permissions !== null) {
            $role->permissions()->sync($permissions);
        }
        
        return $role;
    }
}