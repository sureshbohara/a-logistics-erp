<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class InventoryAdjustmentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'warehouse_id' => 'required|uuid|exists:warehouses,id',
            'item_name' => 'required|string|max:255',
            'category' => 'nullable|string|max:100',
            'unit' => 'required|string|max:30',
            'quantity' => 'required|numeric|min:0.01',
            'minimum_stock' => 'nullable|numeric|min:0',
            'type' => 'required|in:in,out,adjustment',
            'transaction_date' => 'required|date',
            'remarks' => 'nullable|string|max:500',
        ];
    }
}