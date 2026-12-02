<?php

namespace App\Http\Requests\Procurement;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GoodsReceiptRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('goods_receipt')?->id ?? $this->route('goodsReceipt')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'receipt_number' => ['nullable', 'string', 'max:50',
                Rule::unique('goods_receipts', 'receipt_number')->ignore($id)->where('tenant_id', $tenantId)],
            'purchase_order_id' => 'required|uuid|exists:purchase_orders,id',
            'receipt_date' => 'required|date',
            'delivery_note_number' => 'nullable|string|max:100',
            'supplier_invoice_number' => 'nullable|string|max:100',
            'remarks' => 'nullable|string',
            'status' => 'required|in:draft,confirmed,cancelled',
            
    
            'items' => 'required|array|min:1',
            'items.*.purchase_order_item_id' => 'required|uuid|exists:purchase_order_items,id',
            'items.*.ordered_quantity' => 'required|numeric|min:0',
            'items.*.received_quantity' => 'required|numeric|min:0',
            'items.*.accepted_quantity' => 'nullable|numeric|min:0',
            'items.*.rejected_quantity' => 'nullable|numeric|min:0',
            'items.*.batch_number' => 'nullable|string|max:100',
            'items.*.expiry_date' => 'nullable|date',
            'items.*.remarks' => 'nullable|string',
        ];
    }
}