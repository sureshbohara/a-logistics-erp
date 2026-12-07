<?php

namespace App\Http\Controllers\Procurement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Procurement\GoodsReceiptRequest;
use App\Models\Procurement\{GoodsReceipt, PurchaseOrder};
use App\Services\Procurement\GoodsReceiptService;
use Illuminate\Http\Request;

class GoodsReceiptController extends Controller
{
    public function __construct(protected GoodsReceiptService $service) {}

    public function index(Request $request)
    {
        return inertia('Procurement/GoodsReceipts/Index', [
            'receipts' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return inertia('Procurement/GoodsReceipts/Form', [
            'goodsReceipt' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(GoodsReceiptRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('procurement.goods-receipts.index')->with('success', 'Goods receipt created successfully.');
    }

    public function show(GoodsReceipt $goodsReceipt)
    {
        return inertia('Procurement/GoodsReceipts/Show', [
            'goodsReceipt' => $goodsReceipt->load([
                'items.purchaseOrderItem',
                'purchaseOrder.supplier',
                'purchaseOrder.items',
                'branch',
                'receivedBy',
            ]),
        ]);
    }

    public function edit(GoodsReceipt $goodsReceipt)
    {
        return inertia('Procurement/GoodsReceipts/Form', [
            'goodsReceipt' => $goodsReceipt->load(['items.purchaseOrderItem', 'purchaseOrder.items']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(GoodsReceiptRequest $request, GoodsReceipt $goodsReceipt)
    {
        $this->service->update($goodsReceipt, $request->validated());
        return redirect()->route('procurement.goods-receipts.index')->with('success', 'Goods receipt updated successfully.');
    }

    public function destroy(GoodsReceipt $goodsReceipt)
    {
        $this->service->delete($goodsReceipt);
        return back()->with('success', 'Goods receipt deleted successfully.');
    }

    public function confirm(GoodsReceipt $goodsReceipt)
    {
        $goodsReceipt->load('items.purchaseOrderItem', 'purchaseOrder');
        $this->service->confirm($goodsReceipt);
        return back()->with('success', 'Goods receipt confirmed successfully.');
    }


    public function cancel(GoodsReceipt $goodsReceipt)
    {
        try {
            $this->service->cancel($goodsReceipt);
            return back()->with('success', 'Goods receipt cancelled successfully. Stock has been reversed.');
        } catch (\Exception $e) {
            return back()->with('error', 'Failed to cancel: ' . $e->getMessage());
        }
    }

    public function getPOItems(PurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->load('items');
        $items = $purchaseOrder->items->map(function($item) {
            return [
                'id' => $item->id,
                'item_name' => $item->item_name,
                'description' => $item->description,
                'quantity' => (float)$item->quantity,
                'unit' => $item->unit,
                'unit_price' => (float)$item->unit_price,
                'received_quantity' => (float)$item->received_quantity,
                'pending_quantity' => max(0, (float)$item->quantity - (float)$item->received_quantity),
            ];
        })->toArray(); 
        
        return response()->json([
            'success' => true,
            'items' => $items,
        ]);
    }
}