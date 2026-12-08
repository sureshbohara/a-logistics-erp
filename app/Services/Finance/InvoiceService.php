<?php

namespace App\Services\Finance;

use App\Models\Finance\Invoice;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Currency};
use App\Models\Jobs\Job;
use App\Models\Master\{ChargeCode, PaymentTerm, TaxRate};
use App\Models\Inventory\InventoryItem;
use App\Services\BaseService;
use App\Models\Master\NumberSequence;
use Illuminate\Support\Facades\{Auth, DB};

class InvoiceService extends BaseService
{
    protected array $searchable = ['invoice_number'];
    protected array $filterable = ['status', 'customer_id', 'branch_id'];
    protected array $relations = ['customer', 'branch', 'currency', 'job', 'paymentTerm', 'items.chargeCode', 'items.inventoryItem', 'items.tax'];

    public function __construct(
        protected InvoiceItemService $itemService,
        protected \App\Services\Inventory\InventoryDeductionService $inventoryService,
        protected \App\Services\Jobs\JobRevenueService $jobRevenueService,
        protected InvoiceJournalService $journalService
    ) {}

    protected function model(): string { return Invoice::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            if (empty($data['invoice_number'])) {
                $data['invoice_number'] = NumberSequence::generate(
                    Auth::user()->tenant_id,
                    'invoice'
                );
            }

            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();

            $totals = $this->itemService->calculateTotals($items);
            $data = array_merge($data, $totals);
            $data['balance_amount'] = $data['total_amount'];

            $invoice = parent::create($data);

            foreach ($items as $index => $item) {
                $preparedItem = $this->itemService->prepare($item, $index, $invoice->id);
                $invoice->items()->create($preparedItem);
                $this->inventoryService->deductIfApplicable($preparedItem, $invoice);
            }

            $this->jobRevenueService->recordIfApplicable($invoice, $totals, $data);
            $this->journalService->createForInvoice($invoice, $items, $totals);

            return $invoice->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'customer', 'currency', 'job']);
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($model, $data) {
            $oldStatus = $model->status;
            $hasItems = array_key_exists('items', $data);
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['updated_by'] = Auth::id();

            $totals = $hasItems ? $this->itemService->calculateTotals($items) : [
                'total_amount' => $model->total_amount, 'subtotal' => $model->subtotal,
                'tax_amount' => $model->tax_amount, 'discount_amount' => $model->discount_amount,
            ];
            
            if ($hasItems) {
                $data = array_merge($data, $totals);
                $data['balance_amount'] = max(0, $data['total_amount'] - ($model->paid_amount ?? 0));
            }

            $model->update($data);

            if ($hasItems) {
                $model->items()->delete();
                foreach ($items as $index => $item) {
                    $model->items()->create($this->itemService->prepare($item, $index, $model->id));
                }
            }

            $newStatus = $data['status'] ?? $oldStatus;

            if ($oldStatus === 'draft' && in_array($newStatus, ['sent', 'partial', 'paid', 'overdue'])) {
                $this->journalService->createForInvoice($model, $hasItems ? $items : $model->items->toArray(), $totals);
            } elseif ($model->journal_entry_id && $hasItems) {
                $existingJe = \App\Models\Finance\JournalEntry::find($model->journal_entry_id);
                if ($existingJe && $existingJe->status === 'draft') {
                    $existingJe->lines()->delete();
                    $existingJe->delete();
                    $this->journalService->createForInvoice($model, $items, $totals);
                }
            }

            return $model->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'customer', 'currency', 'job', 'journalEntry']);
        });
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;
        return [
            'customers' => Customer::active()->select('id', 'company_name', 'contact_person')->get()->map(fn ($c) => ['value' => (string) $c->id, 'label' => $c->company_name ?? $c->contact_person])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()->map(fn ($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()->map(fn ($c) => ['value' => (string) $c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'jobs' => Job::active()->select('id', 'job_number')->get()->map(fn ($j) => ['value' => (string) $j->id, 'label' => $j->job_number])->values(),
            'paymentTerms' => PaymentTerm::active()->select('id', 'name')->get()->map(fn ($t) => ['value' => (string) $t->id, 'label' => $t->name])->values(),
            'chargeCodes' => ChargeCode::active()->where('tenant_id', $tenantId)->select('id', 'charge_code', 'charge_name', 'default_price')->orderBy('charge_name')->get()->map(fn ($c) => ['id' => (string) $c->id, 'charge_code' => $c->charge_code, 'charge_name' => $c->charge_name, 'default_price' => (float) $c->default_price, 'unit' => 'job', 'type' => 'charge'])->values(),
            'inventoryItems' => InventoryItem::query()->where('tenant_id', $tenantId)->where('is_active', true)->select('id', 'item_code', 'item_name', 'unit', 'cost_price', 'current_stock')->orderBy('item_name')->get()->map(fn ($i) => ['id' => (string) $i->id, 'item_code' => $i->item_code, 'item_name' => $i->item_name, 'unit' => $i->unit, 'default_price' => (float) $i->cost_price, 'current_stock' => (float) $i->current_stock, 'type' => 'inventory'])->values(),
            'taxRates' => TaxRate::query()->where('tenant_id', $tenantId)->active()->select('id', 'tax_name', 'tax_code', 'rate')->orderBy('tax_name')->get()->map(fn ($t) => ['id' => (string) $t->id, 'tax_name' => $t->tax_name, 'tax_code' => $t->tax_code, 'rate' => (float) $t->rate])->values(),
        ];
    }
}