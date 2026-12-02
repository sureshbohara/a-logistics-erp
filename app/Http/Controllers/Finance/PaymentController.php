<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\PaymentRequest;
use App\Models\Finance\Payment;
use App\Services\Finance\PaymentService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentController extends Controller
{
    public function __construct(protected PaymentService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/Payments/Index', [
            'payments' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'payment_direction'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Finance/Payments/Form', [
            'payment' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(PaymentRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('finance.payments.index')->with('success', 'Payment created successfully.');
    }

    public function show(Payment $payment)
    {
        return Inertia::render('Finance/Payments/Show', [
            'payment' => $payment->load([
                'customer', 'supplier', 'branch', 'currency', 'journalEntry',
                'allocations.document',
            ]),
        ]);
    }

    public function edit(Payment $payment)
    {
        return Inertia::render('Finance/Payments/Form', [
            'payment' => $payment,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(PaymentRequest $request, Payment $payment)
    {
        $this->service->update($payment, $request->validated());
        return redirect()->route('finance.payments.index')->with('success', 'Payment updated successfully.');
    }

    public function destroy(Payment $payment)
    {
        $this->service->delete($payment);
        return back()->with('success', 'Payment deleted successfully.');
    }

    public function confirm(Payment $payment)
    {
        $this->service->confirm($payment);
        return back()->with('success', 'Payment confirmed successfully.');
    }

    public function reconcile(Payment $payment)
    {
        $this->service->reconcile($payment);
        return back()->with('success', 'Payment reconciled successfully.');
    }
}