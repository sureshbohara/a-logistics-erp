<?php

namespace Database\Seeders;

use App\Models\Auth\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $modules = [
            // Core
            'dashboard', 'users', 'roles', 'permissions', 'settings',
            
            // Organization
            'tenants', 'branches', 'departments', 'designations', 'employees',
            
            // CRM
            'customers', 'suppliers', 'leads', 'follow_ups',
            
            // Jobs
            'jobs', 'job_assignments', 'job_costs', 'job_revenues', 'job_documents',
            
            // Procurement
            'purchase_requests', 'quotations', 'purchase_orders', 'goods_receipts',
            
            // Freight
            'shipments', 'bookings', 'containers', 'tracking',
            
            // Customs
            'customs_cases', 'declarations', 'customs_payments', 'goods_release',
            
            // Transport
            'vehicles', 'drivers', 'trips', 'fuel', 'carrying',
            
            // D2D
            'pickups', 'deliveries', 'pod',
            
            // Finance
            'accounts', 'bank_accounts', 'invoices', 'bills', 'payments', 'journals', 'expense_claims',
            
            // Workflow
            'approvals', 'sla',
            
            // System
            'number_sequences', 'audit_logs', 'file_uploads', 'notifications',
            
            // Masters
            'countries', 'currencies', 'payment_terms', 'tax_rates',
        ];

        $actions = ['view', 'create', 'edit', 'delete', 'export', 'approve'];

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