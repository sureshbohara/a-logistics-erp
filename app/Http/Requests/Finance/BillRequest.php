<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;


class BillRequest extends FormRequest
{
   
    public function authorize(): bool
    {
        return true;
    }


    public function rules(): array
    {
        $billId   = $this->route('bill')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id'            => 'required|uuid|exists:branches,id',
            'bill_number'          => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('bills', 'bill_number')
                    ->ignore($billId)
                    ->where('tenant_id', $tenantId),
            ],
            'supplier_bill_number' => 'nullable|string|max:100',
            'supplier_id'          => 'required|uuid|exists:suppliers,id',
            'job_id'               => 'nullable|uuid|exists:jobs,id',
            'bill_date'            => 'required|date',
            'due_date'             => 'nullable|date|after_or_equal:bill_date',
            'currency_id'          => 'required|uuid|exists:currencies,id',
            'exchange_rate'        => 'nullable|numeric|min:0',
            'status'               => 'required|in:draft,received,partial,paid,overdue,cancelled',
            'notes'                => 'nullable|string',

            // Line items
            'items'                => 'required|array|min:1',
            'items.*.item_type'    => 'nullable|string|in:inventory,charge',
            'items.*.inventory_item_id' => 'nullable|uuid|exists:inventory_items,id',
            'items.*.charge_code_id'    => 'nullable|uuid|exists:charge_codes,id',
            'items.*.item_name'         => 'required|string|max:255',
            'items.*.description'       => 'nullable|string',
            'items.*.quantity'          => 'required|numeric|min:0.01',
            'items.*.unit'              => 'required|string|max:30',
            'items.*.unit_price'        => 'required|numeric|min:0',
            'items.*.discount'          => 'nullable|numeric|min:0',
            'items.*.tax_id'            => 'nullable|uuid|exists:tax_rates,id',
            'items.*.tax_rate'          => 'nullable|numeric|min:0',
        ];
    }
}