<?php

namespace App\Services\Master;

use App\Models\Master\NumberSequence;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class NumberSequenceService extends BaseService
{

    protected array $searchable = ['sequence_type', 'prefix'];
    

    protected array $filterable = ['reset_period'];

    protected function model(): string
    {
        return NumberSequence::class;
    }

 
    public function create(array $data): NumberSequence
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        return parent::create($data);
    }
}