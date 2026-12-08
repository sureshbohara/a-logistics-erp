<?php

namespace App\Services\Procurement;

use App\Models\Procurement\SupplierQuotation;
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;
use App\Models\Master\NumberSequence;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\ValidationException;

class SupplierQuotationService extends BaseService
{
    protected array $searchable = ['quotation_number'];
    protected array $filterable = ['status', 'supplier_id', 'request_id', 'job_id'];
    protected array $relations = ['supplier', 'request', 'job', 'currency', 'branch', 'items'];

    protected function model(): string { return SupplierQuotation::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            if (empty($data['quotation_number'])) {
                $data['quotation_number'] = NumberSequence::generate(
                    Auth::user()->tenant_id,
                    'quotation'
                );
            }
            
            $quotation = parent::create($data);
            $this->syncItems($quotation, $items);
            $this->recalculateQuotation($quotation);

            return $quotation->load('items');
        });
    }

    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model 
    {
        return DB::transaction(function () use ($model, $data) {
            $quotation = $model;
            $items = $data['items'] ?? [];
            unset($data['items']);

            if (blank($data['quotation_number'] ?? null)) {
                unset($data['quotation_number']);
            }

            $quotation->update($data);
            $this->syncItems($quotation, $items);
            $this->recalculateQuotation($quotation);

            return $quotation->load('items');
        });
    }

    protected function syncItems(SupplierQuotation $quotation, array $items): void 
    {
        $existingItems = $quotation->items()->get()->keyBy('id');
        $submittedIds = [];

        foreach ($items as $item) {
            $itemId = $item['id'] ?? null;
            $quantity = (float) $item['quantity'];
            $unitPrice = (float) $item['unit_price'];
            $discount = (float) ($item['discount'] ?? 0);
            $taxRate = (float) ($item['tax_rate'] ?? 0);

            $lineSubtotal = $quantity * $unitPrice;

            if ($discount > $lineSubtotal) {
                throw ValidationException::withMessages(['items' => 'Item discount cannot exceed its subtotal.']);
            }

            $taxableAmount = $lineSubtotal - $discount;
            $taxAmount = $taxableAmount * ($taxRate / 100);
            $lineTotal = $taxableAmount + $taxAmount;

            $itemData = [
                'item_name' => $item['item_name'],
                'description' => $item['description'] ?? null,
                'quantity' => $quantity,
                'unit' => $item['unit'] ?? 'pcs',
                'unit_price' => $unitPrice,
                'discount' => $discount,
                'tax_rate' => $taxRate,
                'tax_amount' => round($taxAmount, 2),
                'total_amount' => round($lineTotal, 2),
                'remarks' => $item['remarks'] ?? null,
            ];

            if ($itemId) {
                if (!$existingItems->has($itemId)) {
                    throw ValidationException::withMessages(['items' => 'Invalid quotation item selected.']);
                }
                $existingItems->get($itemId)->update($itemData);
                $submittedIds[] = $itemId;
            } else {
                $newItem = $quotation->items()->create($itemData);
                $submittedIds[] = $newItem->id;
            }
        }

        $quotation->items()->whereNotIn('id', $submittedIds)->delete();
    }

    protected function recalculateQuotation(SupplierQuotation $quotation): void 
    {
        $items = $quotation->items()->get();
        $subtotal = 0; $discountAmount = 0; $taxAmount = 0; $totalAmount = 0;

        foreach ($items as $item) {
            $lineSubtotal = (float) $item->quantity * (float) $item->unit_price;
            $subtotal += $lineSubtotal;
            $discountAmount += (float) $item->discount;
            $taxAmount += (float) $item->tax_amount;
            $totalAmount += (float) $item->total_amount;
        }

        $quotation->update([
            'subtotal' => round($subtotal, 2),
            'discount_amount' => round($discountAmount, 2),
            'tax_amount' => round($taxAmount, 2),
            'total_amount' => round($totalAmount, 2),
        ]);
    }

    public function accept(SupplierQuotation $quotation): SupplierQuotation 
    {
        $quotation->update(['status' => 'accepted']);
        return $quotation->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()->get()->map(fn ($s) => ['value' => $s->id, 'label' => $s->supplier_code . ' - ' . $s->company_name])->values(),
            'branches' => Branch::active()->get()->map(fn ($b) => ['value' => $b->id, 'label' => $b->branch_name])->values(),
            'currencies' => Currency::active()->get()->map(fn ($c) => ['value' => $c->id, 'label' => $c->code . ' - ' . $c->name])->values(),
        ];
    }
}