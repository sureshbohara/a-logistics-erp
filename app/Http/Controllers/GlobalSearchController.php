<?php

namespace App\Http\Controllers;

use App\Models\CRM\{Customer, Supplier};
use App\Models\Finance\{Invoice, ChartOfAccount};
use App\Models\Jobs\Job;
use App\Models\Organization\Employee;
use Illuminate\Http\Request;

class GlobalSearchController extends Controller
{
    public function search(Request $request){
        $query = trim($request->query('q', ''));
        $tenantId = auth()->user()->tenant_id;

        if (strlen($query) < 2) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $results = [];

        $results['customers'] = Customer::where('tenant_id', $tenantId)
            ->where(function ($q) use ($query) {
                $q->where('company_name', 'like', "%{$query}%")
                  ->orWhere('contact_person', 'like', "%{$query}%");
            })->limit(5)->get(['id', 'company_name', 'contact_person'])
            ->map(fn($c) => [
                'id' => $c->id,
                'title' => $c->company_name,
                'subtitle' => $c->contact_person ? "Contact: {$c->contact_person}" : 'No contact person',
                'type' => 'customer',
                'url' => route('crm.customers.edit', $c->id),
            ]);

        $results['invoices'] = Invoice::where('tenant_id', $tenantId)
            ->where('invoice_number', 'like', "%{$query}%")
            ->limit(5)->get(['id', 'invoice_number', 'total_amount'])
            ->map(fn($i) => [
                'id' => $i->id,
                'title' => "Invoice: {$i->invoice_number}",
                'subtitle' => "Amount: NPR " . number_format($i->total_amount, 2),
                'type' => 'invoice',
                'url' => route('finance.invoices.show', $i->id),
            ]);

        $results['jobs'] = Job::where('tenant_id', $tenantId)
            ->where('job_number', 'like', "%{$query}%")
            ->limit(5)->get(['id', 'job_number', 'status'])
            ->map(fn($j) => [
                'id' => $j->id,
                'title' => "Job: {$j->job_number}",
                'subtitle' => "Status: " . ucfirst(str_replace('_', ' ', $j->status)),
                'type' => 'job',
                'url' => route('jobs.show', $j->id),
            ]);

        $results['employees'] = Employee::where('tenant_id', $tenantId)
            ->where(function ($q) use ($query) {
                $q->where('first_name', 'like', "%{$query}%")
                  ->orWhere('last_name', 'like', "%{$query}%")
                  ->orWhere('employee_code', 'like', "%{$query}%");
            })->limit(5)->get(['id', 'first_name', 'last_name', 'employee_code'])
            ->map(fn($e) => [
                'id' => $e->id,
                'title' => trim("{$e->first_name} {$e->last_name}"),
                'subtitle' => "Code: {$e->employee_code}",
                'type' => 'employee',
                'url' => route('organization.employees.edit', $e->id),
            ]);

        $results['accounts'] = ChartOfAccount::where('tenant_id', $tenantId)
            ->where(function ($q) use ($query) {
                $q->where('account_name', 'like', "%{$query}%")
                  ->orWhere('account_code', 'like', "%{$query}%");
            })->limit(5)->get(['id', 'account_name', 'account_code'])
            ->map(fn($a) => [
                'id' => $a->id,
                'title' => $a->account_name,
                'subtitle' => "Code: {$a->account_code}",
                'type' => 'account',
                'url' => route('finance.chart-of-accounts.edit', $a->id),
            ]);

        $results = array_filter($results, fn($arr) => count($arr) > 0);

        return response()->json([
            'success' => true,
            'data' => $results
        ]);
    }
}