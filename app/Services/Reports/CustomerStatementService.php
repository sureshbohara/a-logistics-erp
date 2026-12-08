<?php

namespace App\Services\Reports;

use App\Models\Finance\{Invoice, Payment};
use App\Models\CRM\Customer;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;

class CustomerStatementService
{
    public function getStatement(Customer $customer, array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

        // Get all transactions
        $invoices = Invoice::where('tenant_id', $tenantId)
            ->where('customer_id', $customer->id)
            ->whereBetween('invoice_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['sent', 'partial', 'paid', 'overdue'])
            ->select('id', 'invoice_number', 'invoice_date', 'due_date', 'total_amount', 'paid_amount', 'balance_amount', 'status')
            ->orderBy('invoice_date', 'asc')
            ->get()
            ->map(fn($inv) => [
                'type' => 'invoice',
                'date' => $inv->invoice_date,
                'reference' => $inv->invoice_number,
                'debit' => (float) $inv->total_amount,
                'credit' => 0,
                'status' => $inv->status,
                'due_date' => $inv->due_date,
            ]);

        $payments = Payment::where('tenant_id', $tenantId)
            ->where('customer_id', $customer->id)
            ->where('payment_direction', 'inbound')
            ->whereBetween('payment_date', [$dateFrom, $dateTo])
            ->whereIn('status', ['confirmed', 'reconciled'])
            ->select('id', 'payment_number', 'payment_date', 'amount', 'status')
            ->orderBy('payment_date', 'asc')
            ->get()
            ->map(fn($pay) => [
                'type' => 'payment',
                'date' => $pay->payment_date,
                'reference' => $pay->payment_number,
                'debit' => 0,
                'credit' => (float) $pay->amount,
                'status' => $pay->status,
                'due_date' => null,
            ]);

    
        $transactions = $invoices->merge($payments)->sortBy('date')->values();

   
        $openingBalance = $this->getOpeningBalance($customer, $dateFrom);
        $runningBalance = $openingBalance;
        
        $transactions = $transactions->map(function ($tx) use (&$runningBalance) {
            $runningBalance += $tx['debit'] - $tx['credit'];
            $tx['balance'] = round($runningBalance, 2);
            return $tx;
        });


        $aging = $this->calculateAging($customer, $dateTo);

        return [
            'customer' => $customer,
            'summary' => [
                'opening_balance' => round($openingBalance, 2),
                'total_invoices' => $invoices->sum('debit'),
                'total_payments' => $payments->sum('credit'),
                'closing_balance' => round($runningBalance, 2),
            ],
            'transactions' => $transactions,
            'aging' => $aging,
            'date_range' => ['from' => $dateFrom, 'to' => $dateTo],
        ];
    }

    private function getOpeningBalance(Customer $customer, string $beforeDate): float
    {
        $tenantId = Auth::user()->tenant_id;

        $invoicesBefore = Invoice::where('tenant_id', $tenantId)
            ->where('customer_id', $customer->id)
            ->where('invoice_date', '<', $beforeDate)
            ->whereIn('status', ['sent', 'partial', 'paid', 'overdue'])
            ->sum('balance_amount');

        return (float) $invoicesBefore;
    }

    private function calculateAging(Customer $customer, string $asOfDate): array
    {
        $tenantId = Auth::user()->tenant_id;
        $asOf = Carbon::parse($asOfDate);

        $overdueInvoices = Invoice::where('tenant_id', $tenantId)
            ->where('customer_id', $customer->id)
            ->whereIn('status', ['sent', 'partial', 'overdue'])
            ->where('balance_amount', '>', 0)
            ->get();

        $current = 0; $d30 = 0; $d60 = 0; $d90 = 0; $over90 = 0;

        foreach ($overdueInvoices as $invoice) {
            if (!$invoice->due_date) {
                $current += (float) $invoice->balance_amount;
                continue;
            }

            $daysOverdue = $asOf->diffInDays(Carbon::parse($invoice->due_date), false);

            if ($daysOverdue <= 0) {
                $current += (float) $invoice->balance_amount;
            } elseif ($daysOverdue <= 30) {
                $d30 += (float) $invoice->balance_amount;
            } elseif ($daysOverdue <= 60) {
                $d60 += (float) $invoice->balance_amount;
            } elseif ($daysOverdue <= 90) {
                $d90 += (float) $invoice->balance_amount;
            } else {
                $over90 += (float) $invoice->balance_amount;
            }
        }

        return [
            'current' => round($current, 2),
            'days_30' => round($d30, 2),
            'days_60' => round($d60, 2),
            'days_90' => round($d90, 2),
            'over_90' => round($over90, 2),
            'total' => round($current + $d30 + $d60 + $d90 + $over90, 2),
        ];
    }

    public function getCustomers(): array
    {
        $tenantId = Auth::user()->tenant_id;
        return Customer::where('tenant_id', $tenantId)
            ->where('status', 'active')
            ->select('id', 'company_name', 'customer_code')
            ->orderBy('company_name')
            ->get()
            ->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->company_name])
            ->values()
            ->toArray();
    }
}