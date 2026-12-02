<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class GoodsReleaseRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'release_number' => 'nullable|string|max:100',
            'release_date' => 'required|date',
            'received_by' => 'nullable|string|max:255',
            'received_by_contact' => 'nullable|string|max:30',
            'received_by_id_type' => 'nullable|string|max:50',
            'received_by_id_number' => 'nullable|string|max:100',
            'remarks' => 'nullable|string',
            
       
            'release_document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'signature_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ];
    }
}