<?php
namespace App\Services\Finance;
use App\Models\Finance\Bill;
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class BillService extends BaseService {

    protected array $searchable = ['bill_number', 'supplier_bill_number'];

    protected array $filterable = ['status', 'supplier_id', 'branch_id'];

    protected array $relations  = ['supplier', 'branch', 'currency', 'job', 'items.chargeCode', 'items.tax'];
    
    protected function model(): string { return Bill::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['bill_number'] = $data['bill_number'] ?? (new Bill())->generateNumber('bill_number');
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            $totals = $this->calculateTotals($items);
            $data = array_merge($data, $totals);
            $bill = parent::create($data);
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['created_by'] = Auth::id();
                    $bill->items()->create($item);
                }
            }
            return $bill->load('items', 'supplier', 'currency');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['updated_by'] = Auth::id();
            $totals = $this->calculateTotals($items);
            $data = array_merge($data, $totals);
            $model->update($data);
            $model->items()->delete();
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['updated_by'] = Auth::id();
                    $model->items()->create($item);
                }
            }
            return $model->load('items', 'supplier', 'currency');
        });
    }

    private function calculateTotals(array $items): array {
        $subtotal = 0; $taxAmount = 0; $discountAmount = 0;
        foreach ($items as $i => $item) {
            $lineTotal = ($item['quantity'] * $item['unit_price']);
            $disc = $item['discount'] ?? 0;
            $taxRate = $item['tax_rate'] ?? 0;
            $discountAmount += $disc;
            $taxableAmount = $lineTotal - $disc;
            $tax = $taxableAmount * ($taxRate / 100);
            $taxAmount += $tax;
            $subtotal += $lineTotal;
            $items[$i]['total'] = $taxableAmount + $tax;
        }
        return ['subtotal' => $subtotal, 'discount_amount' => $discountAmount, 'tax_amount' => $taxAmount, 'total_amount' => $subtotal - $discountAmount + $taxAmount];
    }

    public function getDropdownData(): array {
        return [
            'suppliers' => Supplier::active()->select('id', 'company_name')->get()->map(fn($s) => ['value' => (string)$s->id, 'label' => $s->company_name])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'jobs' => Job::active()->select('id', 'job_number')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => $j->job_number])->values(),
        ];
    }
}