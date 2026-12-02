<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsItemRequest;
use App\Models\Customs\{CustomsCase, CustomsItem};
use App\Services\Customs\CustomsItemService;
use Illuminate\Support\Facades\Auth;

class CustomsItemController extends Controller
{
    public function __construct(protected CustomsItemService $service) {}

    public function store(CustomsItemRequest $request, CustomsCase $case){
        $data = $request->validated();
        $data['customs_case_id'] = $case->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
    
        if (empty($data['total_value']) && isset($data['quantity'], $data['unit_value'])) {
            $data['total_value'] = $data['quantity'] * $data['unit_value'];
        }

        $this->service->create($data);
        return back()->with('success', 'Item added successfully.');
    }

    public function update(CustomsItemRequest $request, CustomsCase $case, CustomsItem $item){
        abort_if($item->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        if (empty($data['total_value']) && isset($data['quantity'], $data['unit_value'])) {
            $data['total_value'] = $data['quantity'] * $data['unit_value'];
        }
        $this->service->update($item, $data);
        return back()->with('success', 'Item updated successfully.');
    }


    public function destroy(CustomsCase $case, CustomsItem $item){
        abort_if($item->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $this->service->delete($item);
        return back()->with('success', 'Item deleted successfully.');
    }

}