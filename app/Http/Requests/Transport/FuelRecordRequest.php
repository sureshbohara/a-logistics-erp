<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class FuelRecordRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'fuel_type' => 'required|string|max:30',
            'quantity_liters' => 'required|numeric|min:0',
            'price_per_liter' => 'required|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'odometer_reading' => 'required|numeric|min:0',
            'fuel_efficiency' => 'nullable|numeric|min:0',
            'fuel_date' => 'required|date',
            'supplier_name' => 'nullable|string|max:255',
            'fuel_station' => 'nullable|string|max:200',
            'receipt_number' => 'nullable|string|max:100',
            'receipt_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'remarks' => 'nullable|string',
        ];
    }
}