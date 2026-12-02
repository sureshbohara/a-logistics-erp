<?php

namespace App\Http\Requests\Transport;

use Illuminate\Foundation\Http\FormRequest;

class TripStopRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'sequence' => 'required|integer|min:1',
            'stop_type' => 'required|in:pickup,delivery,fuel,rest,checkpoint,other',
            'location_name' => 'required|string|max:255',
            'address' => 'nullable|string',
            'contact_person' => 'nullable|string|max:255',
            'contact_phone' => 'nullable|string|max:30',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'planned_arrival' => 'nullable|date',
            'actual_arrival' => 'nullable|date',
            'departure_time' => 'nullable|date',
            'waiting_minutes' => 'nullable|integer|min:0',
            'status' => 'required|in:pending,arrived,in_progress,completed,skipped',
            'remarks' => 'nullable|string',
        ];
    }
}