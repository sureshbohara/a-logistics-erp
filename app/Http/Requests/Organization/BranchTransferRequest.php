<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BranchTransferRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'from_branch_id' => ['required', 'uuid', 'exists:branches,id', Rule::notIn([$this->input('to_branch_id')])],
            'to_branch_id' => 'required|uuid|exists:branches,id',
            'transfer_type' => 'required|in:employee,asset,stock,document,other',
            'transfer_date' => 'required|date',
            'expected_arrival_date' => 'nullable|date|after_or_equal:transfer_date',
            'remarks' => 'nullable|string',
            'items' => 'nullable|array',
            'items.*.item_type' => 'required|in:employee,asset,stock_item',
            'items.*.item_id' => 'nullable|uuid',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0',
            'items.*.unit' => 'nullable|string|max:30',
            'items.*.unit_value' => 'nullable|numeric|min:0',
        ];
    }

    public function messages(): array
    {
        return ['from_branch_id.not_in' => 'Source and destination branch cannot be the same.'];
    }
}