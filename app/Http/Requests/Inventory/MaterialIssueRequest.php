<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class MaterialIssueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'warehouse_id' => 'required|uuid|exists:warehouses,id',
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'issue_date' => 'required|date',
            'purpose' => 'nullable|string|max:500',
            'status' => 'required|in:draft,issued,cancelled',
            'remarks' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.inventory_item_id' => 'required|uuid|exists:inventory_items,id',
            'items.*.quantity' => 'required|numeric|min:0.001',
            'items.*.remarks' => 'nullable|string',
        ];
    }
}