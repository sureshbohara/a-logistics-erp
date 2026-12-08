<?php

namespace App\Services\Inventory;

use App\Models\Inventory\Warehouse;
use App\Models\Auth\User;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class WarehouseService extends BaseService
{
    protected array $searchable = ['name', 'location'];
    protected array $filterable = ['is_active', 'tenant_id'];
    protected array $relations = ['manager'];

    protected function model(): string
    {
        return Warehouse::class;
    }

    public function create(array $data): Model
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();

        return parent::create($data);
    }

    public function update($model, array $data): Model
    {
        $data['updated_by'] = Auth::id();

        return parent::update($model, $data);
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'managers' => User::where('tenant_id', $tenantId)
                ->where('is_active', true)
                ->select('id', 'username', 'email')
                ->orderBy('username')
                ->get()
                ->map(fn ($u) => [
                    'value' => (string) $u->id,
                    'label' => $u->username . ' (' . $u->email . ')',
                ])
                ->values(),
        ];
    }
}