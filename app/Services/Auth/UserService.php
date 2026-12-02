<?php

namespace App\Services\Auth;

use App\Models\Auth\{User, Role};
use App\Models\Organization\Branch;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth; 
use Illuminate\Support\Facades\Hash;

class UserService extends BaseService
{
    protected array $searchable = ['username', 'email'];
    protected array $filterable = ['is_active', 'tenant_id'];
    protected array $relations  = ['tenant', 'roles', 'employee'];

    protected function model(): string
    {
        return User::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['password'] = Hash::make($data['password']);
        $user = parent::create($data);

        if (!empty($data['roles'])) {
            $user->roles()->sync($data['roles']);
        }
        return $user;
    }

    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
    {
        unset($data['tenant_id']);

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user = parent::update($model, $data);

        if (isset($data['roles'])) {
            $user->roles()->sync($data['roles']);
        }
        return $user;
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'roles'    => Role::where('tenant_id', $tenantId)
                              ->where('is_active', true)
                              ->get(['id', 'role_name', 'role_code']),
            'branches' => Branch::where('tenant_id', $tenantId)
                                ->where('status', 'active')
                                ->get(['id', 'branch_name']),
        ];
    }
}