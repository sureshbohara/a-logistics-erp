<?php

namespace App\Services\Finance;

use App\Models\Finance\Invoice;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Currency};
use App\Models\Jobs\Job;
use App\Models\Master\{ChargeCode, PaymentTerm, TaxRate};
use App\Models\Inventory\InventoryItem;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class InvoiceService extends BaseService
{
    protected array $searchable = ['invoice_number'];

    protected array $filterable = [
        'status',
        'customer_id',
        'branch_id',
    ];

    protected array $relations = [
        'customer',
        'branch',
        'currency',
        'job',
        'paymentTerm',
        'items.chargeCode',
        'items.inventoryItem',
        'items.tax',
    ];

    protected function model(): string
    {
        return Invoice::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['invoice_number'] = $data['invoice_number']
                ?: (new Invoice())->generateNumber('invoice_number');

            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();

            $data = array_merge(
                $data,
                $this->calculateTotals($items)
            );

            $invoice = parent::create($data);

            foreach ($items as $index => $item) {
                $invoice->items()->create(
                    $this->prepareItem($item, $index)
                );
            }

            return $invoice->load([
                'items.chargeCode',
                'items.inventoryItem',
                'items.tax',
                'customer',
                'currency',
            ]);
        });
    }

    public function update(
        $model,
        array $data
    ): \Illuminate\Database\Eloquent\Model {
        return DB::transaction(function () use ($model, $data) {
            $hasItems = array_key_exists('items', $data);
            $items = $data['items'] ?? [];

            unset($data['items']);

            $data['updated_by'] = Auth::id();

            if ($hasItems) {
                $data = array_merge(
                    $data,
                    $this->calculateTotals($items)
                );
            }

            $model->update($data);

            if ($hasItems) {
                $model->items()->delete();

                foreach ($items as $index => $item) {
                    $model->items()->create(
                        $this->prepareItem($item, $index)
                    );
                }
            }

            return $model->load([
                'items.chargeCode',
                'items.inventoryItem',
                'items.tax',
                'customer',
                'currency',
            ]);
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

        $chargeCodeId = $type === 'charge'
            ? ($item['charge_code_id'] ?? null)
            : null;

        $inventoryItemId = $type === 'inventory'
            ? ($item['inventory_item_id'] ?? null)
            : null;

        return [
            'tenant_id' => Auth::user()->tenant_id,
            'created_by' => Auth::id(),

            'charge_code_id' => $chargeCodeId ?: null,
            'inventory_item_id' => $inventoryItemId ?: null,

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
        $subtotal = 0;
        $discountAmount = 0;
        $taxAmount = 0;

        foreach ($items as $item) {
            $quantity = max(0, (float) ($item['quantity'] ?? 0));
            $unitPrice = max(0, (float) ($item['unit_price'] ?? 0));
            $discount = max(0, (float) ($item['discount'] ?? 0));
            $taxRate = max(0, (float) ($item['tax_rate'] ?? 0));

            $lineAmount = $quantity * $unitPrice;
            $taxableAmount = max(0, $lineAmount - $discount);

            $subtotal += $lineAmount;
            $discountAmount += $discount;
            $taxAmount += $taxableAmount * ($taxRate / 100);
        }

        return [
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'total_amount' => $subtotal - $discountAmount + $taxAmount,
        ];
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'customers' => Customer::active()
                ->select('id', 'company_name', 'contact_person')
                ->get()
                ->map(fn ($customer) => [
                    'value' => (string) $customer->id,
                    'label' => $customer->company_name
                        ?? $customer->contact_person,
                ])
                ->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn ($branch) => [
                    'value' => (string) $branch->id,
                    'label' => $branch->branch_name,
                ])
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn ($currency) => [
                    'value' => (string) $currency->id,
                    'label' => "{$currency->code} - {$currency->name}",
                ])
                ->values(),

            'jobs' => Job::active()
                ->select('id', 'job_number')
                ->get()
                ->map(fn ($job) => [
                    'value' => (string) $job->id,
                    'label' => $job->job_number,
                ])
                ->values(),

            'paymentTerms' => PaymentTerm::active()
                ->select('id', 'name')
                ->get()
                ->map(fn ($term) => [
                    'value' => (string) $term->id,
                    'label' => $term->name,
                ])
                ->values(),

            // Service / Charge Code options
            'chargeCodes' => ChargeCode::active()
                ->where('tenant_id', $tenantId)
                ->select(
                    'id',
                    'charge_code',
                    'charge_name',
                    'default_price'
                )
                ->orderBy('charge_name')
                ->get()
                ->map(fn ($charge) => [
                    'id' => (string) $charge->id,
                    'charge_code' => $charge->charge_code,
                    'charge_name' => $charge->charge_name,
                    'default_price' => (float) $charge->default_price,
                    'unit' => 'job',
                    'type' => 'charge',
                ])
                ->values(),

         
            'inventoryItems' => InventoryItem::query()
                ->where('tenant_id', $tenantId)
                ->where('is_active', true)
                ->select(
                    'id',
                    'item_code',
                    'item_name',
                    'unit',
                    'cost_price',
                    'current_stock'
                )
                ->orderBy('item_name')
                ->get()
                ->map(fn ($item) => [
                    'id' => (string) $item->id,
                    'item_code' => $item->item_code,
                    'item_name' => $item->item_name,
                    'unit' => $item->unit,
                    'default_price' => (float) $item->cost_price,
                    'current_stock' => (float) $item->current_stock,
                    'type' => 'inventory',
                ])
                ->values(),

            'taxRates' => TaxRate::query()
                ->where('tenant_id', $tenantId)
                ->active()
                ->select('id', 'tax_name', 'tax_code', 'rate')
                ->orderBy('tax_name')
                ->get()
                ->map(fn ($tax) => [
                    'id' => (string) $tax->id,
                    'tax_name' => $tax->tax_name,
                    'tax_code' => $tax->tax_code,
                    'rate' => (float) $tax->rate,
                ])
                ->values(),
        ];
    }
}