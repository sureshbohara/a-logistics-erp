<?php

namespace App\Services\Finance;

use App\Models\Finance\{Bill, BillItem, JournalEntry, JournalEntryLine};
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Models\Master\{ChargeCode, PaymentTerm, TaxRate, NumberSequence};
use App\Models\Inventory\InventoryItem;
use App\Models\Jobs\Job;
use App\Models\Procurement\PurchaseOrder;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB, Log};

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

            if (empty($data['bill_number'])) {
                $data['bill_number'] = NumberSequence::generate(
                    Auth::user()->tenant_id,
                    'bill'
                );
            }
            
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            
            $totals = $this->calculateTotals($items);
            $data = array_merge($data, $totals);
            $data['balance_amount'] = $data['total_amount'];

            $bill = parent::create($data);

            foreach ($items as $index => $item) {
                $bill->items()->create($this->prepareItem($item, $index, $bill->id));
            }

       
            $this->createJournalEntryForBill($bill, $items, $totals);

            return $bill->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'supplier', 'currency', 'job']);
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

            $totals = $hasItems ? $this->calculateTotals($items) : [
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
                    $model->items()->create($this->prepareItem($item, $index, $model->id));
                }
            }

      
            $newStatus = $data['status'] ?? $oldStatus;
            if ($oldStatus === 'draft' && in_array($newStatus, ['received', 'approved', 'partial', 'paid'])) {
                $itemsForJe = $hasItems ? $items : $model->load('items')->items->toArray();
                $this->createJournalEntryForBill($model, $itemsForJe, $totals);
            } elseif ($model->journal_entry_id && $hasItems) {
                $existingJe = JournalEntry::find($model->journal_entry_id);
                if ($existingJe && $existingJe->status === 'draft') {
                    $existingJe->lines()->delete();
                    $existingJe->delete();
                    $this->createJournalEntryForBill($model, $items, $totals);
                }
            }

            return $model->load(['items.chargeCode', 'items.inventoryItem', 'items.tax', 'supplier', 'currency', 'job', 'journalEntry']);
        });
    }

    private function prepareItem(array $item, int $index, string $billId): array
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
            'bill_id' => $billId,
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

    private function createJournalEntryForBill(Bill $bill, array $items, array $totals): void
    {
        if (in_array($bill->status, ['draft', 'cancelled'])) {
            return;
        }

        DB::transaction(function () use ($bill, $items, $totals) {
            $tenantId = $bill->tenant_id;
            $cleanBillNum = strtoupper(preg_replace('/[^A-Z0-9]/', '', $bill->bill_number));
            $entryNumber = 'JE-BILL-' . substr($cleanBillNum, 0, 35) . '-' . now()->format('YmdHis');

            $journal = JournalEntry::create([
                'tenant_id' => $tenantId,
                'branch_id' => $bill->branch_id,
                'entry_number' => $entryNumber,
                'entry_date' => $bill->bill_date,
                'reference_type' => 'Bill',
                'reference_id' => $bill->id,
                'description' => "Bill {$bill->bill_number} - {$bill->supplier->company_name}",
                'currency_id' => $bill->currency_id,
                'exchange_rate' => $bill->exchange_rate ?? 1,
                'total_debit' => $totals['total_amount'],
                'total_credit' => $totals['total_amount'],
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
            ]);

        
            foreach ($items as $item) {
   
                $itemType = $item['item_type'] ?? 'charge';
                
                $qty = max(0, (float) ($item['quantity'] ?? 0));
                $price = max(0, (float) ($item['unit_price'] ?? 0));
                $disc = max(0, (float) ($item['discount'] ?? 0));
                $rate = max(0, (float) ($item['tax_rate'] ?? 0));
                
                $lineTotal = ($qty * $price - $disc) * (1 + ($rate / 100));
                $accountId = null;

                if ($itemType === 'inventory' && !empty($item['inventory_item_id'])) {
                    $invItem = InventoryItem::find($item['inventory_item_id']);
                    $accountId = $invItem?->asset_account_id;
                } else {
                    $charge = ChargeCode::find($item['charge_code_id'] ?? null);
                    $accountId = $charge?->cost_account_id; 
                }

          
                if (!$accountId) {
                    $accountId = \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)
                        ->where('account_type', 'expense')
                        ->where('is_active', true)
                        ->value('id');
                }

                if ($accountId) {
                    JournalEntryLine::create([
                        'tenant_id' => $tenantId,
                        'journal_entry_id' => $journal->id,
                        'account_id' => $accountId,
                        'debit' => $lineTotal,
                        'credit' => 0,
                        'base_debit' => $lineTotal * ($bill->exchange_rate ?? 1),
                        'description' => $item['item_name'] ?? 'Bill Item',
                    ]);
                } else {
                    Log::warning("Bill {$bill->bill_number}: No Expense/Asset Account found for item.");
                }
            }

   
            $apAccountId = $bill->supplier->payable_account_id ?? 
                \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_type', 'liability')
                ->where('account_name', 'like', '%Payable%')
                ->value('id');

            if ($apAccountId) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId,
                    'journal_entry_id' => $journal->id,
                    'account_id' => $apAccountId,
                    'debit' => 0,
                    'credit' => $totals['total_amount'],
                    'base_credit' => $totals['total_amount'] * ($bill->exchange_rate ?? 1),
                    'description' => "AP - {$bill->supplier->company_name}",
                ]);
            } else {
                Log::warning("Bill {$bill->bill_number}: No AP Account found for Journal Entry.");
            }

            $bill->update(['journal_entry_id' => $journal->id]);
        });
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
            'suppliers' => Supplier::active()->where('tenant_id', $tenantId)->select('id', 'supplier_code', 'company_name')->get()
                ->map(fn ($s) => ['value' => (string) $s->id, 'label' => $s->company_name ?? $s->supplier_code])->values(),

            'branches' => Branch::active()->select('id', 'branch_name')->get()
                ->map(fn ($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])->values(),

            'currencies' => Currency::active()->select('id', 'code', 'name')->get()
                ->map(fn ($c) => ['value' => (string) $c->id, 'label' => "{$c->code} - {$c->name}"])->values(),

            'jobs' => Job::active()->select('id', 'job_number')->get()
                ->map(fn ($j) => ['value' => (string) $j->id, 'label' => $j->job_number])->values(),

            'paymentTerms' => PaymentTerm::active()->select('id', 'term_name')->get()
                ->map(fn ($t) => ['value' => (string) $t->id, 'label' => $t->term_name])->values(),

            'purchaseOrders' => PurchaseOrder::where('tenant_id', $tenantId)->where('status', 'approved')->select('id', 'po_number')->get()
                ->map(fn ($p) => ['value' => (string) $p->id, 'label' => $p->po_number])->values(),

            'chargeCodes' => ChargeCode::active()->where('tenant_id', $tenantId)
                ->select('id', 'charge_code', 'charge_name', 'default_price', 'unit')->orderBy('charge_name')->get()
                ->map(fn ($c) => [
                    'id' => (string) $c->id, 'charge_code' => $c->charge_code, 'charge_name' => $c->charge_name,
                    'default_price' => (float) $c->default_price, 'unit' => $c->unit ?? 'job', 'type' => 'charge',
                ])->values(),

            'inventoryItems' => InventoryItem::query()->where('tenant_id', $tenantId)->where('is_active', true)
                ->select('id', 'item_code', 'item_name', 'unit', 'cost_price', 'current_stock')->orderBy('item_name')->get()
                ->map(fn ($i) => [
                    'id' => (string) $i->id, 'item_code' => $i->item_code, 'item_name' => $i->item_name,
                    'unit' => $i->unit, 'default_price' => (float) $i->cost_price, 'current_stock' => (float) $i->current_stock, 'type' => 'inventory',
                ])->values(),

            'taxRates' => TaxRate::query()->where('tenant_id', $tenantId)->active()
                ->select('id', 'tax_name', 'tax_code', 'rate')->orderBy('tax_name')->get()
                ->map(fn ($t) => ['id' => (string) $t->id, 'tax_name' => $t->tax_name, 'tax_code' => $t->tax_code, 'rate' => (float) $t->rate])->values(),
        ];
    }
}