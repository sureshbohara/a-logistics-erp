<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\InvoiceRequest;
use App\Models\Finance\Invoice;
use App\Models\Finance\BankAccount;
use App\Services\Finance\InvoiceService;
use App\Services\Approval\ApprovalService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    

    public function __construct(protected InvoiceService $service,protected ApprovalService $approvalService) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/Invoices/Index', [
            'invoices' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'customer_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Finance/Invoices/Form', [
            'invoice' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(InvoiceRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('finance.invoices.index')->with('success', 'Invoice created successfully.');
    }

    public function show(Invoice $invoice)
    {
        return Inertia::render('Finance/Invoices/Show', [
            'invoice' => $invoice->load([
                'customer', 'job', 'shipment', 'customsCase',
                'branch', 'currency', 'paymentTerm',
                'items.chargeCode', 'items.tax', 'journalEntry',
            ]),
        ]);
    }

    public function edit(Invoice $invoice)
    {
        return Inertia::render('Finance/Invoices/Form', [
            'invoice' => $invoice->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(InvoiceRequest $request, Invoice $invoice){
        $oldStatus = $invoice->status;
        $newStatus = $request->status;
        $this->service->update($invoice, $request->validated());
        if ($oldStatus === 'draft' && $newStatus === 'sent') {
            try {
                $this->approvalService->createRequest(
                    'Invoice', 
                    $invoice->id,
                    $request->notes ?? 'Invoice approval request'
                );
            } catch (\Exception $e) {
                return back()->with('error', 'Invoice updated, but Approval failed: ' . $e->getMessage());
            }
        }
        return redirect()->route('finance.invoices.index')->with('success', 'Invoice updated successfully.');
    }

    public function destroy(Invoice $invoice)
    {
        $this->service->delete($invoice);
        return back()->with('success', 'Invoice deleted successfully.');
    }

    public function updateStatus(Request $request, Invoice $invoice)
    {
        $request->validate(['status' => 'required|in:draft,sent,partial,paid,overdue,cancelled,written_off']);
        $this->service->update($invoice, ['status' => $request->status]);
        return back()->with('success', 'Status updated successfully.');
    }

    public function send(Invoice $invoice)
    {
        $this->service->update($invoice, ['status' => 'sent']);
        return back()->with('success', 'Invoice sent successfully.');
    }

    public function markPaid(Invoice $invoice)
    {
        $this->service->update($invoice, [
            'status' => 'paid', 
            'paid_amount' => $invoice->total_amount, 
            'balance_amount' => 0
        ]);
        return back()->with('success', 'Invoice marked as paid successfully.');
    }



    public function downloadPdf(Invoice $invoice){
        $invoice->load(['customer','currency','job','items.chargeCode','items.inventoryItem','items.tax']);
        $company = [
            'name' => $invoice->tenant->name ?? 'Your Company',
            'address' => $invoice->tenant->address ?? '',
            'pan_number' => $invoice->tenant->pan_number ?? '',
            'vat_number' => $invoice->tenant->vat_number ?? '',
            'phone' => $invoice->tenant->phone ?? '',
            'email' => $invoice->tenant->email ?? '',
        ];

        $defaultBank = BankAccount::where('tenant_id', $invoice->tenant_id)
            ->where('is_active', true)->with('bank')->first();

        $pdf = Pdf::loadView('pdf.invoice', ['invoice' => $invoice,'company' => $company,'defaultBank' => $defaultBank]);

        $pdf->setPaper('a4', 'portrait');
        $filename = 'Invoice-' . $invoice->invoice_number . '.pdf';
        return $pdf->download($filename);
    }

    
    public function previewPdf(Invoice $invoice){
        $invoice->load(['customer','currency','job','items.chargeCode','items.inventoryItem','items.tax']);
        $company = [
            'name' => $invoice->tenant->name ?? 'Your Company',
            'address' => $invoice->tenant->address ?? '',
            'pan_number' => $invoice->tenant->pan_number ?? '',
            'vat_number' => $invoice->tenant->vat_number ?? '',
            'phone' => $invoice->tenant->phone ?? '',
            'email' => $invoice->tenant->email ?? '',
        ];
        $defaultBank = BankAccount::where('tenant_id', $invoice->tenant_id)
            ->where('is_active', true)->with('bank')->first();
        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoice,
            'company' => $company,
            'defaultBank' => $defaultBank,
        ]);
        $pdf->setPaper('a4', 'portrait');
        return $pdf->stream('Invoice-' . $invoice->invoice_number . '.pdf');
    }
}