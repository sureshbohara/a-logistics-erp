<?php

namespace App\Http\Requests\Shipment;

use Illuminate\Foundation\Http\FormRequest;

class ShipmentDocumentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'document_type'   => 'required|string|max:100',
            'document_number' => 'nullable|string|max:100',
            'document_name'   => 'required|string|max:255',
            'file'            => 'required|file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:10240',
            'issue_date'      => 'nullable|date',
            'expiry_date'     => 'nullable|date|after_or_equal:issue_date',
        ];
    }
}