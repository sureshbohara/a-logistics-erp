<?php

namespace App\Services\Procurement;

use App\Models\Procurement\PurchaseRequest;
use App\Models\Organization\{Branch, Currency, Department};
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class PurchaseRequestService extends BaseService
{
    protected array $searchable = ['request_number', 'purpose'];
    protected array $filterable = ['status', 'priority', 'branch_id', 'department_id', 'job_id'];
    protected array $relations  = ['branch', 'department', 'currency', 'requestedBy', 'approvedBy', 'job', 'items'];

    protected function model(): string { return PurchaseRequest::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['request_number'] = $data['request_number'] ?? (new PurchaseRequest())->generateNumber('request_number');
            $data['requested_by'] = Auth::id();
            $data['tenant_id'] = Auth::user()->tenant_id;

            $pr = parent::create($data);
            
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['estimated_total'] = ($item['quantity'] ?? 0) * ($item['estimated_unit_price'] ?? 0);
                    $pr->items()->create($item);
                }
            }
            return $pr->load('items');
        });
    }


    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            
            $model->update($data);
            
            if (!empty($items)) {
                $model->items()->delete();
                
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['estimated_total'] = ($item['quantity'] ?? 0) * ($item['estimated_unit_price'] ?? 0);
                    $model->items()->create($item);
                }
            }
            
            return $model->load('items');
        });
    }

    public function approve(PurchaseRequest $pr): PurchaseRequest
    {
        $pr->update(['status' => 'approved', 'approved_by' => Auth::id(), 'approved_at' => now()]);
        return $pr->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'branches'    => Branch::active()->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => Department::active()->select('id', 'department_name')->get()->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
            'currencies'  => Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->code])->values(),
            'jobs'        => Job::active()->select('id', 'job_number', 'job_title')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
        ];
    }
}