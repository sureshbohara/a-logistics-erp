<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            // ── Phase 1: Global Master ────────────────────
            CountrySeeder::class,
            CurrencySeeder::class,

            // ── Phase 2: Organization Structure ───────────
            TenantSeeder::class,
            BranchSeeder::class,
            DepartmentSeeder::class,
            DesignationSeeder::class,
            EmployeeSeeder::class,

            // ── Phase 3: Auth & Security ──────────────────
            PermissionSeeder::class,
            RoleSeeder::class,
            UserSeeder::class,

            // ── Phase 4: Tenant-Scoped Master ─────────────
            PaymentTermSeeder::class,
            TaxRateSeeder::class,
            ChargeCodeSeeder::class,       
            LocationSeeder::class,         
            HsCodeSeeder::class,           
            NumberSequenceSeeder::class,
            SettingSeeder::class,
            HolidaySeeder::class,
            WorkingHourSeeder::class,
            ApprovalWorkflowSeeder::class,

            // ── Phase 5: CRM ──────────────────────────────
            CustomerSeeder::class,
            SupplierSeeder::class,

            // ── Phase 6: Finance & Accounting ─────────────
            ChartOfAccountSeeder::class,
            AccountingPeriodSeeder::class,
            BankAccountSeeder::class,
            WarehouseSeeder::class,
            JobSeeder::class,

            // Module-specific Chart of Accounts
            TransportChartOfAccountsSeeder::class,
            ShipmentChartOfAccountsSeeder::class,
            CustomsChartOfAccountsSeeder::class,
            ProcurementChartOfAccountsSeeder::class,

            // ── Phase 7: Transport Module ─────────────────
            VehiclesSeeder::class,      
            DriversSeeder::class,     
            TripSeeder::class,            
            ShipmentSeeder::class,     

            // ── Phase 8: Customs Module ───────────────────
            CustomsCaseSeeder::class,     

            // ── Phase 9: Procurement Module ───────────────
            PurchaseRequestSeeder::class,   
            SupplierQuotationSeeder::class,  
            PurchaseOrderSeeder::class,       

            // ── Phase 10: HR & Payroll ────────────────────
            SalaryComponentSeeder::class,
            LeaveTypeSeeder::class,
            PayrollTestSeeder::class,
        ]);

        $this->command->info('');
        $this->command->info('═══════════════════════════════════════════');
        $this->command->info('  ✅ ALL SEEDERS COMPLETED SUCCESSFULLY!  ');
        $this->command->info('═══════════════════════════════════════════');
    }
}