<?php

namespace App\Services\Finance;

use App\Models\Finance\{BankAccount, Bank, ChartOfAccount};
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class BankAccountService extends BaseService
{
    protected array $searchable = ['account_name', 'account_number', 'iban'];

    protected array $filterable = ['is_active', 'is_default', 'bank_id', 'branch_id', 'currency_id'];

    protected array $relations = ['bank', 'branch', 'currency', 'chartOfAccount'];

    protected function model(): string
    {
        return BankAccount::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();

        return parent::create($data);
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['updated_by'] = Auth::id();

        return parent::update($model, $data);
    }

    public function getDropdownData(): array
    {
        return [
            'banks' => Bank::active()
                ->select('id', 'bank_name', 'bank_code')
                ->get()
                ->map(fn($b) => ['value' => (string) $b->id, 'label' => $b->bank_name])
                ->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => ['value' => (string) $c->id, 'label' => "{$c->code} - {$c->name}"])
                ->values(),

            'chartOfAccounts' => ChartOfAccount::active()
                ->select('id', 'account_code', 'account_name')
                ->get()
                ->map(fn($a) => ['value' => (string) $a->id, 'label' => "{$a->account_code} - {$a->account_name}"])
                ->values(),
        ];
    }
}