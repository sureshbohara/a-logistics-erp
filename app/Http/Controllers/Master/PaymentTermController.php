<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\PaymentTermRequest;
use App\Models\Master\PaymentTerm;
use App\Services\Master\PaymentTermService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentTermController extends Controller
{
    public function __construct(protected PaymentTermService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/PaymentTerms/Index', [
            'paymentTerms' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(PaymentTermRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Payment term created.');
    }

    public function update(PaymentTermRequest $request, PaymentTerm $paymentTerm){
        $this->service->update($paymentTerm, $request->validated());
        return back()->with('success', 'Payment term updated.');
    }

    public function destroy(PaymentTerm $paymentTerm){
        $this->service->delete($paymentTerm);
        return back()->with('success', 'Payment term deleted.');
    }

    public function updateStatus(Request $request, PaymentTerm $paymentTerm){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($paymentTerm, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}