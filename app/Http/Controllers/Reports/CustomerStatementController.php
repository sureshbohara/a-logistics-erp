<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Models\CRM\Customer;
use App\Services\Reports\CustomerStatementService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

class CustomerStatementController extends Controller
{
    public function __construct(protected CustomerStatementService $service)
    {
    }

    public function index(Request $request){
        $filters = $request->only(['customer_id', 'date_from', 'date_to']);
        
        $statement = null;
        if (!empty($filters['customer_id'])) {
            $customer = Customer::find($filters['customer_id']);
            if ($customer) {
                $statement = $this->service->getStatement($customer, $filters);
            }
        }

        return Inertia::render('Reports/CustomerStatement/Index', [
            'filters' => $filters,
            'statement' => $statement,
            'customers' => $this->service->getCustomers(),
        ]);
    }

    public function export(Request $request){
        $filters = $request->only(['customer_id', 'date_from', 'date_to']);
        
        if (empty($filters['customer_id'])) {
            return back()->with('error', 'Please select a customer.');
        }

        $customer = Customer::find($filters['customer_id']);
        $statement = $this->service->getStatement($customer, $filters);
        
        $filename = 'statement-' . $customer->company_name . '-' . now()->format('Y-m-d') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($statement) {
            $file = fopen('php://output', 'w');
            
            fputcsv($file, ['Customer Statement']);
            fputcsv($file, ['Customer:', $statement['customer']->company_name]);
            fputcsv($file, ['Period:', $statement['date_range']['from'] . ' to ' . $statement['date_range']['to']]);
            fputcsv($file, []);
            
            fputcsv($file, ['Date', 'Type', 'Reference', 'Debit', 'Credit', 'Balance']);
            
            foreach ($statement['transactions'] as $tx) {
                fputcsv($file, [
                    $tx['date'],
                    ucfirst($tx['type']),
                    $tx['reference'],
                    $tx['debit'] > 0 ? $tx['debit'] : '',
                    $tx['credit'] > 0 ? $tx['credit'] : '',
                    $tx['balance'],
                ]);
            }
            
            fputcsv($file, []);
            fputcsv($file, ['', '', 'Opening Balance', '', '', $statement['summary']['opening_balance']]);
            fputcsv($file, ['', '', 'Total Invoices', $statement['summary']['total_invoices'], '', '']);
            fputcsv($file, ['', '', 'Total Payments', '', $statement['summary']['total_payments'], '']);
            fputcsv($file, ['', '', 'Closing Balance', '', '', $statement['summary']['closing_balance']]);
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function pdf(Customer $customer, Request $request)
    {
        $filters = $request->only(['date_from', 'date_to']);
        $statement = $this->service->getStatement($customer, $filters);
        
        $company = [
            'name' => $customer->tenant->name ?? 'Your Company',
            'address' => $customer->tenant->address ?? '',
            'pan_number' => $customer->tenant->pan_number ?? '',
            'phone' => $customer->tenant->phone ?? '',
            'email' => $customer->tenant->email ?? '',
        ];

        $pdf = Pdf::loadView('pdf.customer-statement', [
            'statement' => $statement,
            'company' => $company,
        ]);

        $pdf->setPaper('a4', 'portrait');
        return $pdf->download('Statement-' . $customer->company_name . '.pdf');
    }
}