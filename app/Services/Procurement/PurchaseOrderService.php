<?php

namespace App\Services\Procurement;

use App\Models\Procurement\PurchaseOrder;
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Models\Jobs\Job;
use App\Models\Procurement\PurchaseRequest;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class PurchaseOrderService extends BaseService
{
    protected array $searchable = ['po_number'];
    protected array $filterable = ['status', 'supplier_id', 'branch_id', 'job_id'];
    protected array $relations  = ['supplier', 'branch', 'currency', 'job', 'request', 'approvedBy', 'createdBy', 'items'];

    protected function model(): string { return PurchaseOrder::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['po_number'] = $data['po_number'] ?? (new PurchaseOrder())->generateNumber('po_number');
            $data['created_by'] = Auth::id();
            $data['tenant_id'] = Auth::user()->tenant_id;

            $totals = $this->calculateTotals($items, $data['discount_amount'] ?? 0, $data['shipping_amount'] ?? 0);
            
            $data = array_merge($data, [
                'subtotal' => $totals['subtotal'],
                'tax_amount' => $totals['tax_amount'],
                'total_amount' => $totals['total_amount'],
            ]);

            $po = parent::create($data);
            
            if (!empty($totals['items'])) {
                foreach ($totals['items'] as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $po->items()->create($item);
                }
            }
            return $po->load('items', 'supplier', 'currency', 'createdBy', 'approvedBy');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $totals = $this->calculateTotals($items, $data['discount_amount'] ?? 0, $data['shipping_amount'] ?? 0);
            
            $data = array_merge($data, [
                'subtotal' => $totals['subtotal'],
                'tax_amount' => $totals['tax_amount'],
                'total_amount' => $totals['total_amount'],
                'updated_by' => Auth::id(),
            ]);

            $model->update($data);
            
            if (!empty($totals['items'])) {
                $model->items()->delete();
                foreach ($totals['items'] as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $model->items()->create($item);
                }
            }
            return $model->load('items', 'supplier', 'currency', 'createdBy', 'approvedBy');
        });
    }

    private function calculateTotals(array $items, float $discount, float $shipping): array
    {
        $subtotal = 0;
        $totalTax = 0;

        foreach ($items as $index => $item) {
            $qty = (float)($item['quantity'] ?? 0);
            $price = (float)($item['unit_price'] ?? 0);
            $taxRate = (float)($item['tax_rate'] ?? 0);
            
            $lineSubtotal = $qty * $price;
            $lineTax = $lineSubtotal * ($taxRate / 100);
            $lineTotal = $lineSubtotal + $lineTax;
            
            $subtotal += $lineSubtotal;
            $totalTax += $lineTax;
            
            $items[$index]['total_amount'] = $lineTotal;
        }

        $grandTotal = $subtotal - $discount + $totalTax + $shipping;

        return [
            'items' => $items,
            'subtotal' => $subtotal,
            'tax_amount' => $totalTax,
            'total_amount' => $grandTotal,
        ];
    }

    public function approve(PurchaseOrder $po): PurchaseOrder
    {
        $po->update(['status' => 'approved', 'approved_by' => Auth::id(), 'approved_at' => now()]);
        return $po->refresh();
    }

    public function send(PurchaseOrder $po): PurchaseOrder
    {
        $po->update(['status' => 'sent']);
        return $po->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get()->map(fn($s) => ['value' => (string)$s->id, 'label' => "{$s->supplier_code} - {$s->company_name}"])->values(),
            'branches'  => Branch::active()->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'currencies'=> Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->code])->values(),
            'jobs'      => Job::active()->select('id', 'job_number', 'job_title')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => "{$j->job_number} - {$j->job_title}"])->values(),
            'requests'  => PurchaseRequest::whereIn('status', ['approved', 'converted'])->select('id', 'request_number')->get()->map(fn($r) => ['value' => (string)$r->id, 'label' => $r->request_number])->values(),
        ];
    }
}