<?php

namespace App\Services\CRM;

use App\Models\CRM\Supplier;
use App\Models\Organization\Country;
use App\Models\Organization\Currency;
use App\Models\Master\PaymentTerm;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Class SupplierService
 *
 * Business logic for supplier management.
 *
 * @package App\Services\CRM
 */
class SupplierService extends BaseService
{
    /**
     * The attributes that are searchable.
     *
     * @var array<int, string>
     */
    protected array $searchable = [
        'supplier_code',
        'company_name',
        'contact_person',
        'email',
        'phone',
    ];

    /**
     * The attributes that are filterable.
     *
     * @var array<int, string>
     */
    protected array $filterable = [
        'status',
        'supplier_type',
        'country_id',
    ];

    /**
     * The relations to eager load.
     *
     * @var array<int, string>
     */
    protected array $relations = [
        'country',
        'currency',
        'paymentTerm',
    ];

    /**
     * Get the model class for this service.
     *
     * @return string
     */
    protected function model(): string
    {
        return Supplier::class;
    }

    /**
     * Create a new supplier with auto-generated supplier code.
     *
     * @param  array<string, mixed> $data
     * @return Model
     */
    public function create(array $data): Model
    {
        if (empty($data['supplier_code'])) {
            $count = Supplier::where('tenant_id', Auth::user()->tenant_id)->count() + 1;
            $data['supplier_code'] = 'SUP-' . str_pad($count, 5, '0', STR_PAD_LEFT);
        }

        $data['tenant_id'] = $data['tenant_id'] ?? Auth::user()->tenant_id;

        return parent::create($data);
    }

   public function updateStatus(Model $model, mixed $statusValue): Model
    {
        $model->update(['status' => $statusValue]);
        return $model->refresh();
    }

    /**
     * Get dropdown data for supplier forms.
     *
     * @return array<string, mixed>
     */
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
        ];
    }
}