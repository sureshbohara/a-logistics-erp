<?php

namespace App\Services\CRM;

use App\Models\CRM\Customer;
use App\Models\Organization\Country;
use App\Models\Organization\Currency;
use App\Models\Organization\Employee;
use App\Models\Master\PaymentTerm;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;


class CustomerService extends BaseService
{
   
    protected array $searchable = [
        'customer_code',
        'company_name',
        'contact_person',
        'email',
        'phone',
    ];

  
    protected array $filterable = [
        'status',
        'customer_type',
        'assigned_sales_person_id',
        'country_id',
    ];

    protected array $relations = [
        'country',
        'currency',
        'paymentTerm',
        'assignedSalesPerson',
    ];

  
    protected function model(): string
    {
        return Customer::class;
    }

  
    public function create(array $data): Model
    {
        if (empty($data['customer_code'])) {
            $count = Customer::where('tenant_id', Auth::user()->tenant_id)->count() + 1;
            $data['customer_code'] = 'CUS-' . str_pad($count, 5, '0', STR_PAD_LEFT);
        }

        $data['tenant_id'] = $data['tenant_id'] ?? Auth::user()->tenant_id;

        return parent::create($data);
    }

    public function updateStatus(Model $model, mixed $statusValue): Model
    {
        $model->update(['status' => $statusValue]);
        return $model->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'countries' => Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->country_name,
                ])
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])
                ->values(),

            'paymentTerms' => PaymentTerm::active()
                ->select('id', 'term_name')
                ->get()
                ->map(fn($p) => [
                    'value' => (string) $p->id,
                    'label' => $p->term_name,
                ])
                ->values(),

            'salesPeople' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn($e) => [
                    'value' => (string) $e->id,
                    'label' => "{$e->first_name} {$e->last_name}",
                ])
                ->values(),
        ];
    }
}