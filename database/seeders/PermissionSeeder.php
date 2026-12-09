<?php

namespace Database\Seeders;

use App\Models\Auth\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $modules = [
            // Core & System
            'dashboard', 'system', 'tenants', 'users', 'roles', 'permissions', 'settings', 
            'audit_logs', 'login_history', 'notifications', 'number_sequences', 'file_uploads',

            // Organization & HR
            'organization', 'branches', 'departments', 'designations', 'employees',
            'attendance', 'leaves', 'biometric', 'leave_requests', 'leave_types', 'leave_balances', 
            'holidays', 'working_hours', 'salary_components', 'salaries', 'payroll', 
            'employee_loans', 'reimbursements', 'employee_bank_details',

            // CRM
            'crm', 'customers', 'suppliers', 'leads', 'quotations', 'follow_ups',

            // Operations & Jobs
            'operations', 'jobs', 'job_assignments', 'job_costs', 'job_revenues', 'job_documents',

            // Freight & Customs
            'shipments', 'bookings', 'containers', 'tracking', 
            'customs', 'customs_cases', 'declarations', 'customs_payments', 'goods_release',

            // Transport
            'transport', 'vehicles', 'drivers', 'trips', 'fuel', 'carrying',

            // Procurement
            'procurement', 'purchase_requests', 'supplier_quotations', 'purchase_orders', 'goods_receipts', 'procurement_expenses',

            // Inventory 
            'inventory', 'warehouses', 'material_issues', 'stock_transfers',

            // Finance
            'finance', 'accounts', 'chart_of_accounts', 'journal_entries', 'invoices', 'bills', 
            'payments', 'expenses', 'bank_accounts', 'bank_reconciliations', 'expense_claims',

            // Master Data
            'master_data', 'countries', 'currencies', 'locations', 'charge_codes', 'tax_rates', 'payment_terms', 'number_sequences','documents',

            // Reports
            'reports', 'job_profitability', 'revenue_cost', 'transport_pl', 'inventory_valuation', 
            'payroll_summary', 'receivable_aging', 'attendance_summary', 'payable_aging', 'vehicle_utilization','balance_sheet','customer_statement', 
            'general_ledger','trial_balance','vat_summary',

            // Workflow & Approvals
            'approvals', 'pending_approvals', 'approval_history', 'workflows', 'sla',
        ];


        $actions = ['view', 'create', 'edit', 'delete', 'export', 'approve', 'manage'];

        $count = 0;
        foreach ($modules as $module) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(
                    ['permission_code' => $action . '_' . $module],
                    [
                        'module' => $module,
                        'permission_name' => ucfirst($action) . ' ' . ucwords(str_replace('_', ' ', $module)),
                        'permission_code' => $action . '_' . $module,
                        'action' => $action,
                    ]
                );
                $count++;
            }
        }

        $this->command->info('✅ Permissions seeded successfully! Total: ' . $count);
    }
}