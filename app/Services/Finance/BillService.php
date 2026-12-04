<?php

namespace App\Services\Finance;

use App\Models\Finance\Bill;
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Models\Master\{ChargeCode, PaymentTerm, TaxRate};
use App\Models\Inventory\InventoryItem;
use App\Models\Jobs\Job;
use App\Models\Procurement\PurchaseOrder;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class BillService extends BaseService
{
    protected array $searchable = ['bill_number', 'supplier_bill_number'];
    protected array $filterable = ['status', 'supplier_id', 'branch_id'];
    protected array $relations = [
        'supplier', 'branch', 'currency', 'job', 'paymentTerm',
        'items.chargeCode', 'items.inventoryItem', 'items.tax',
    ];

    protected function model(): string { return Bill::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['bill_number'] = $data['bill_number'] ?: (new Bill())->generateNumber('bill_number');
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            $data = array_merge($data, $this->calculateTotals($items));

            $bill = parent::create($data);

            foreach ($items as $index => $item) {
                $bill->items()->create($this->prepareItem($item, $index));
            }

            return $bill->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'supplier', 'currency']);
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $hasItems = array_key_exists('items', $data);
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['updated_by'] = Auth::id();

            if ($hasItems) {
                $data = array_merge($data, $this->calculateTotals($items));
            }

            $model->update($data);

            if ($hasItems) {
                $model->items()->delete();
                foreach ($items as $index => $item) {
                    $model->items()->create($this->prepareItem($item, $index));
                }
            }

            return $model->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'supplier', 'currency']);
        });
    }

    private function prepareItem(array $item, int $index): array
    {
        $type = $item['item_type'] ?? 'charge';
        $quantity = max(0, (float) ($item['quantity'] ?? 0));
        $unitPrice = max(0, (float) ($item['unit_price'] ?? 0));
        $discount = max(0, (float) ($item['discount'] ?? 0));
        $taxRate = max(0, (float) ($item['tax_rate'] ?? 0));

        $lineAmount = $quantity * $unitPrice;
        $taxableAmount = max(0, $lineAmount - $discount);
        $taxAmount = $taxableAmount * ($taxRate / 100);

        return [
            'tenant_id' => Auth::user()->tenant_id,
            'created_by' => Auth::id(),
            'item_type' => $type,
            'charge_code_id' => $type === 'charge' ? ($item['charge_code_id'] ?? null) : null,
            'inventory_item_id' => $type === 'inventory' ? ($item['inventory_item_id'] ?? null) : null,
            'item_name' => $item['item_name'] ?? '',
            'description' => $item['description'] ?? '',
            'quantity' => $quantity,
            'unit' => $item['unit'] ?? 'job',
            'unit_price' => $unitPrice,
            'discount' => $discount,
            'tax_id' => $item['tax_id'] ?: null,
            'tax_rate' => $taxRate,
            'tax_amount' => $taxAmount,
            'total' => $taxableAmount + $taxAmount,
            'sort_order' => $index,
        ];
    }

    private function calculateTotals(array $items): array
    {
        $subtotal = 0; $discountAmount = 0; $taxAmount = 0;

        foreach ($items as $item) {
            $qty = max(0, (float) ($item['quantity'] ?? 0));
            $price = max(0, (float) ($item['unit_price'] ?? 0));
            $disc = max(0, (float) ($item['discount'] ?? 0));
            $rate = max(0, (float) ($item['tax_rate'] ?? 0));

            $line = $qty * $price;
            $taxable = max(0, $line - $disc);

            $subtotal += $line;
            $discountAmount += $disc;
            $taxAmount += $taxable * ($rate / 100);
        }

        return [
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'total_amount' => $subtotal - $discountAmount + $taxAmount,
        ];
    }

    public function markPaid(Bill $bill): Bill
    {
        $bill->update([
            'status' => 'paid',
            'paid_amount' => $bill->total_amount,
            'balance_amount' => 0,
        ]);
        return $bill->refresh();
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get()
                ->map(fn ($s) => ['value' => (string) $s->id, 'label' => $s->company_name])->values(),

            'branches' => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn ($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])->values(),

            'currencies' => Currency::active()->select('id', 'code', 'name')->get()
                ->map(fn ($c) => ['value' => (string) $c->id, 'label' => "{$c->code} - {$c->name}"])->values(),

            'jobs' => Job::active()->select('id', 'job_number')->get()
                ->map(fn ($j) => ['value' => (string) $j->id, 'label' => $j->job_number])->values(),

            'paymentTerms' => PaymentTerm::active()->select('id', 'term_name')->get()
                ->map(fn ($t) => ['value' => (string) $t->id, 'label' => $t->term_name])->values(),

            'purchaseOrders' => PurchaseOrder::where('status', 'approved')->select('id', 'po_number')->get()
                ->map(fn ($p) => ['value' => (string) $p->id, 'label' => $p->po_number])->values(),

            'chargeCodes' => ChargeCode::active()->where('tenant_id', $tenantId)
                ->select('id', 'charge_code', 'charge_name', 'default_price', 'unit')->orderBy('charge_name')->get()
                ->map(fn ($c) => [
                    'id' => (string) $c->id,
                    'charge_code' => $c->charge_code,
                    'charge_name' => $c->charge_name,
                    'default_price' => (float) $c->default_price,
                    'unit' => $c->unit ?? 'job',
                    'type' => 'charge',
                ])->values(),

            'inventoryItems' => InventoryItem::query()->where('tenant_id', $tenantId)->where('is_active', true)
                ->select('id', 'item_code', 'item_name', 'unit', 'cost_price', 'current_stock')->orderBy('item_name')->get()
                ->map(fn ($i) => [
                    'id' => (string) $i->id,
                    'item_code' => $i->item_code,
                    'item_name' => $i->item_name,
                    'unit' => $i->unit,
                    'default_price' => (float) $i->cost_price,
                    'current_stock' => (float) $i->current_stock,
                    'type' => 'inventory',
                ])->values(),

            'taxRates' => TaxRate::query()->where('tenant_id', $tenantId)->active()
                ->select('id', 'tax_name', 'tax_code', 'rate')->orderBy('tax_name')->get()
                ->map(fn ($t) => [
                    'id' => (string) $t->id,
                    'tax_name' => $t->tax_name,
                    'tax_code' => $t->tax_code,
                    'rate' => (float) $t->rate,
                ])->values(),
        ];
    }
}