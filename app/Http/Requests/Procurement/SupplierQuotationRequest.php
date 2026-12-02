<?php

namespace App\Http\Requests\Procurement;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SupplierQuotationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $quotation = $this->route('supplier_quotation');
        $quotationId = $quotation?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            // General Information
            'branch_id' => [
                'nullable',
                'uuid',
                'exists:branches,id',
            ],

            'quotation_number' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('supplier_quotations', 'quotation_number')
                    ->where('tenant_id', $tenantId)
                    ->ignore($quotationId),
            ],

            'request_id' => [
                'nullable',
                'uuid',
                'exists:purchase_requests,id',
            ],

            'supplier_id' => [
                'required',
                'uuid',
                'exists:suppliers,id',
            ],

            'job_id' => [
                'nullable',
                'uuid',
                'exists:jobs,id',
            ],

            'quotation_date' => [
                'required',
                'date',
            ],

            'valid_until' => [
                'nullable',
                'date',
                'after_or_equal:quotation_date',
            ],

            // Currency Information
            'currency_id' => [
                'required',
                'uuid',
                'exists:currencies,id',
            ],

            'exchange_rate' => [
                'nullable',
                'numeric',
                'gt:0',
            ],

            // Delivery & Payment
            'delivery_terms' => [
                'nullable',
                'string',
                'max:100',
            ],

            'payment_terms' => [
                'nullable',
                'string',
                'max:100',
            ],

            'delivery_days' => [
                'nullable',
                'integer',
                'min:0',
            ],

            // Attachment
            'attachment_key' => [
                'nullable',
                'string',
                'max:255',
            ],

            // Status
            'status' => [
                'required',
                Rule::in([
                    'draft',
                    'submitted',
                    'under_review',
                    'accepted',
                    'rejected',
                    'expired',
                ]),
            ],

            'remarks' => [
                'nullable',
                'string',
            ],

            // Quotation Items
            'items' => [
                'required',
                'array',
                'min:1',
            ],

            'items.*.item_name' => [
                'required',
                'string',
                'max:255',
            ],

            'items.*.description' => [
                'nullable',
                'string',
            ],

            'items.*.quantity' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'items.*.unit' => [
                'nullable',
                'string',
                'max:30',
            ],

            'items.*.unit_price' => [
                'required',
                'numeric',
                'min:0',
            ],

            'items.*.discount' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'items.*.tax_rate' => [
                'nullable',
                'numeric',
                'between:0,100',
            ],

            'items.*.remarks' => [
                'nullable',
                'string',
            ],
        ];
    }
}
