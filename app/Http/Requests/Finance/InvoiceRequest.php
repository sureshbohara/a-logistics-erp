<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvoiceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('invoice')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'invoice_number' => ['nullable', 'string', 'max:50', Rule::unique('invoices', 'invoice_number')->ignore($id)->where('tenant_id', $tenantId)],
            'customer_id' => 'required|uuid|exists:customers,id',
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'invoice_date' => 'required|date',
            'due_date' => 'nullable|date|after_or_equal:invoice_date',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'status' => 'required|in:draft,sent,partial,paid,overdue,cancelled,written_off',
            'notes' => 'nullable|string',
            'terms' => 'nullable|string',
            
   
            'items' => 'required|array|min:1',
            'items.*.item_type' => 'nullable|string|in:charge,inventory',
            'items.*.inventory_item_id' => 'nullable|uuid|exists:inventory_items,id', 
            'items.*.charge_code_id' => 'nullable|uuid|exists:charge_codes,id',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.description' => 'nullable|string',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'required|string|max:30',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
            'items.*.tax_id' => 'nullable|uuid|exists:tax_rates,id',
            'items.*.tax_rate' => 'nullable|numeric|min:0',
        ];
    }
}