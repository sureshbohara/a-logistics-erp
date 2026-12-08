<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\PaymentRequest;
use App\Models\Finance\Bill;
use App\Models\Finance\Invoice;
use App\Models\Finance\Payment;
use App\Models\Finance\BankAccount;
use App\Services\Finance\PaymentService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;


class PaymentController extends Controller
{
  
    protected PaymentService $service;

  
    public function __construct(PaymentService $service)
    {
        $this->service = $service;
    }

  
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
        $tenantId = Auth::user()->tenant_id;

        return Inertia::render('Finance/Payments/Form', [
            'payment' => null,
            ...$this->service->getDropdownData(),
            'invoices' => Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->select('id', 'invoice_number', 'customer_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('invoice_date', 'desc')
                ->get(),
            'bills' => Bill::where('tenant_id', $tenantId)
                ->whereIn('status', ['received', 'partial', 'overdue'])
                ->select('id', 'bill_number', 'supplier_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('bill_date', 'desc')
                ->get(),
        ]);
    }

   
    public function store(PaymentRequest $request)
    {
        $this->service->create($request->validated());

        return redirect()
            ->route('finance.payments.index')
            ->with('success', 'Payment created successfully.');
    }



  
    public function edit(Payment $payment)
    {
        $tenantId = Auth::user()->tenant_id;

        return Inertia::render('Finance/Payments/Form', [
            'payment' => $payment->load('allocations'),
            ...$this->service->getDropdownData(),
            'invoices' => Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->select('id', 'invoice_number', 'customer_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('invoice_date', 'desc')
                ->get(),
            'bills' => Bill::where('tenant_id', $tenantId)
                ->whereIn('status', ['received', 'partial', 'overdue'])
                ->select('id', 'bill_number', 'supplier_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('bill_date', 'desc')
                ->get(),
        ]);
    }

  
    public function update(PaymentRequest $request, Payment $payment){
        $this->service->update($payment, $request->validated());
        return redirect()
            ->route('finance.payments.index')
            ->with('success', 'Payment updated successfully.');
    }

  
    public function destroy(Payment $payment){
        $this->service->delete($payment);
        return back()->with('success', 'Payment deleted successfully.');
    }


    public function confirm(Payment $payment){
        $this->service->confirm($payment);
        return back()->with('success', 'Payment confirmed successfully.');
    }

    public function reconcile(Payment $payment){
        $this->service->reconcile($payment);
        return back()->with('success', 'Payment reconciled successfully.');
    }



    public function downloadPdf(Payment $payment){
        $payment->load(['customer', 'supplier', 'currency', 'branch', 'allocations.document']);
        $company = [
            'name' => $payment->tenant->name ?? 'Your Company',
            'address' => $payment->tenant->address ?? '',
            'pan_number' => $payment->tenant->pan_number ?? '',
            'vat_number' => $payment->tenant->vat_number ?? '',
            'phone' => $payment->tenant->phone ?? '',
            'email' => $payment->tenant->email ?? '',
        ];
        $pdf = Pdf::loadView('pdf.receipt', [
            'payment' => $payment,
            'company' => $company,
        ]);
        $pdf->setPaper('a4', 'portrait');
        $filename = 'Receipt-' . $payment->payment_number . '.pdf';
        return $pdf->download($filename);
    }


    public function previewPdf(Payment $payment){
        $payment->load(['customer', 'supplier', 'currency', 'branch', 'allocations.document']);
        $company = [
            'name' => $payment->tenant->name ?? 'Your Company',
            'address' => $payment->tenant->address ?? '',
            'pan_number' => $payment->tenant->pan_number ?? '',
            'vat_number' => $payment->tenant->vat_number ?? '',
            'phone' => $payment->tenant->phone ?? '',
            'email' => $payment->tenant->email ?? '',
        ];
        $pdf = Pdf::loadView('pdf.receipt', [
            'payment' => $payment,
            'company' => $company,
        ]);
        $pdf->setPaper('a4', 'portrait');
        return $pdf->stream('Receipt-' . $payment->payment_number . '.pdf');
    }
    
}