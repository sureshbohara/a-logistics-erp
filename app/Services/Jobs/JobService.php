<?php

namespace App\Services\Jobs;

use App\Models\Jobs\Job;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Country, Currency, Employee};
use App\Models\Auth\User;
use App\Services\BaseService;
use App\Services\Notification\NotificationService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class JobService extends BaseService
{
    protected array $searchable = ['job_number', 'job_title'];
    protected array $filterable = ['status', 'customer_id', 'branch_id', 'service_type','priority'];
    protected array $relations  = ['customer', 'branch', 'currency', 'customerQuotation','assignedEmployee','salesPerson'];
    protected string $defaultSort = 'job_date';
    protected string $defaultDirection = 'desc';

    public function __construct(protected NotificationService $notificationService){}

    protected function model(): string
    {
        return Job::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $data['tenant_id'] = Auth::user()->tenant_id;
            if (empty($data['job_number'])) {
                $data['job_number'] = (new Job())->generateNumber('job_number', 'JOB');
            }
            $job = parent::create($data);
            if (!empty($data['assigned_employee_id'])) {
                $user = User::where('employee_id', $data['assigned_employee_id'])->first();
                if ($user) {
                    $this->notificationService->notifyJobAssignment($user, $job);
                }
            }
            return $job;
        });
    }



    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
    {
        $oldAssignedId = $model->assigned_employee_id ?? null;
        $job = parent::update($model, $data);
        if (!empty($data['assigned_employee_id']) && $data['assigned_employee_id'] !== $oldAssignedId) {
            $user = User::where('employee_id', $data['assigned_employee_id'])->first();
            if ($user) {
                $this->notificationService->notifyJobAssignment($user, $job);
            }
        }
        return $job;
    }


    public function getDropdownData(): array
    {
        return [
            'customers' => Customer::active()
                ->select('id', 'customer_code', 'company_name', 'contact_person')
                ->get()
                ->map(fn ($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->company_name ?? $c->contact_person ?? $c->customer_code,
                ])->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn ($b) => [
                    'value' => (string) $b->id,
                    'label' => $b->branch_name,
                ])->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn ($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),

   
            'countries' => Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn ($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->country_name,
                ])->values(),

            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->get()
                ->map(fn ($e) => [
                    'value' => (string) $e->id,
                    'label' => trim("{$e->first_name} {$e->last_name}"),
                ])->values(),
        ];
    }
}