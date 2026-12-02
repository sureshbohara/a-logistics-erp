<?php

namespace App\Services\Shipment;

use App\Models\Shipment\FreightCost;
use App\Models\CRM\Supplier;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class FreightCostService extends BaseService
{
    protected array $filterable = ['shipment_id', 'job_id', 'status', 'cost_type', 'supplier_id'];
    protected array $relations  = ['shipment', 'job', 'supplier', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return FreightCost::class;
    }

    public function approve(FreightCost $cost): FreightCost
    {
        $cost->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);
        return $cost->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get(),
            'jobs'      => Job::active()->select('id', 'job_number', 'job_title')->get(),
        ];
    }
}