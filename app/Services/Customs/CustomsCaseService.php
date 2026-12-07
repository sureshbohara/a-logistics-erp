<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsCase;
use App\Models\Jobs\Job;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Country, Employee};
use App\Models\Shipment\Shipment;
use App\Services\BaseService;

class CustomsCaseService extends BaseService
{
    protected array $searchable = ['case_number', 'declaration_number', 'customs_office'];
    protected array $filterable = ['status', 'declaration_type', 'customer_id', 'job_id', 'country_id'];
    protected array $relations  = ['customer', 'job', 'branch', 'country', 'assignedEmployee'];

    protected function model(): string
    {
        return CustomsCase::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['case_number'] = $data['case_number'] ?? (new CustomsCase())->generateNumber('case_number');
        return parent::create($data);
    }

    public function canBeReleased(CustomsCase $case): bool
    {

        if ($case->status === 'released') {
            return true;
        }

        if (in_array($case->status, ['duty_paid', 'cleared'])) {
            return true;
        }

        return $case->payments()
            ->where('payment_status', 'paid')
            ->exists();
    }

    public function getDropdownData(): array
    {
        return [
            'jobs' => Job::active()->select('id', 'job_number', 'job_title')->get()
                ->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'customers' => Customer::active()->select('id', 'customer_code', 'company_name')->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->company_name])->values(),
            'shipments' => Shipment::select('id', 'shipment_number')->get()
                ->map(fn($s) => ['value' => (string)$s->id, 'label' => $s->shipment_number])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'countries' => Country::active()->select('id', 'country_name')->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->country_name])->values(),
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get()
                ->map(fn($e) => ['value' => (string)$e->id, 'label' => "{$e->first_name} {$e->last_name}"])->values(),
        ];
    }
}