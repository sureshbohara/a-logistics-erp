// resources/js/utils/menuConfig.js
import {
  LayoutDashboard, Building2, Users, FileText, ArrowLeftRight, MapPin, Layers, UserCheck,
  Handshake, UserPlus, PhoneCall, FileSpreadsheet, Briefcase, Ship, Anchor, Truck, 
  ShoppingCart, PackageCheck, DollarSign, Landmark, Receipt, CreditCard, Wallet,
  Settings, ShieldCheck, Bell, Calendar, Banknote, Map, Hash, Percent, Clock,
  ClipboardCheck, History, FolderTree, BriefcaseMedical, UserCog, Shield,FileCheck,Package,CheckCircle
} from 'lucide-react'; 

export const menuItems = [
  // --------------------------------------------------------------------------
  // 0. Dashboard
  // --------------------------------------------------------------------------
  {
    name: 'Dashboard',
    href: 'dashboard',
    icon: LayoutDashboard,
    permission: 'view_dashboard',
  },

  // --------------------------------------------------------------------------
  // 1. CRM (Customer Relationship Management)
  // --------------------------------------------------------------------------
  {
    name: 'CRM',
    icon: Handshake,
    permission: 'view_crm',
    children: [
      { name: 'Customers', href: 'crm.customers.index', icon: Users, permission: 'view_customers' },
      { name: 'Suppliers', href: 'crm.suppliers.index', icon: UserPlus, permission: 'view_suppliers' },
      { name: 'Leads', href: 'crm.leads.index', icon: UserCheck, permission: 'view_leads' },
      { name: 'Quotations', href: 'crm.customer-quotations.index', icon: FileSpreadsheet, permission: 'view_quotations' },
      { name: 'Follow-ups', href: 'crm.follow-ups.index', icon: PhoneCall, permission: 'view_follow_ups' },
    ],
  },

  // --------------------------------------------------------------------------
  // 2. Operations (Jobs, Shipments, Customs, Transport)
  // --------------------------------------------------------------------------
  {
    name: 'Operations',
    icon: Briefcase,
    permission: 'view_operations',
    children: [
      { name: 'All Jobs', href: 'jobs.index', icon: Briefcase, permission: 'view_jobs' },
      { name: 'Shipments', href: 'shipment.index', icon: Ship, permission: 'view_shipments' },
      { name: 'Customs Cases', href: 'customs.cases.index', icon: FileCheck, permission: 'view_customs' },
      { name: 'Trips', href: 'transport.trips.index', icon: Truck, permission: 'view_trips' },
      { name: 'Carrying Operations', href: 'transport.carrying.index', icon: Package, permission: 'view_carrying' },
      { name: 'Vehicles', href: 'transport.vehicles.index', icon: Truck, permission: 'view_vehicles' },
      { name: 'Drivers', href: 'transport.drivers.index', icon: UserCheck, permission: 'view_drivers' },
    ],
  },

  // --------------------------------------------------------------------------
  // 3. Procurement
  // --------------------------------------------------------------------------
  {
    name: 'Procurement',
    icon: ShoppingCart,
    permission: 'view_procurement',
    children: [
      { name: 'Purchase Requests', href: 'procurement.purchase-requests.index', icon: FileText, permission: 'view_purchase_requests' },
      { name: 'Supplier Quotations', href: 'procurement.supplier-quotations.index', icon: FileSpreadsheet, permission: 'view_supplier_quotations' },
      { name: 'Purchase Orders', href: 'procurement.purchase-orders.index', icon: ShoppingCart, permission: 'view_purchase_orders' },
      { name: 'Goods Receipts', href: 'procurement.goods-receipts.index', icon: PackageCheck, permission: 'view_goods_receipts' },
    ],
  },

  {
     name: 'Inventory',
     icon: Package,
     permission: 'view_inventory',
     children: [
       { name: 'Stock Overview', href: 'inventory.index', icon: Package, permission: 'view_inventory' },
     ],
   },

  // --------------------------------------------------------------------------
  // 4. Finance & Accounting
  // --------------------------------------------------------------------------
   {
    name: 'Finance',
    icon: DollarSign,
    permission: 'view_finance',
    children: [
      { name: 'Chart of Accounts', href: 'finance.chart-of-accounts.index', icon: FolderTree, permission: 'view_chart_of_accounts' },
      { name: 'Accounting Periods', href: 'finance.accounting-periods.index', icon: Calendar, permission: 'view_accounting_periods' },
      { name: 'Journal Entries', href: 'finance.journal-entries.index', icon: FileText, permission: 'view_journal_entries' },
      { name: 'Invoices (AR)', href: 'finance.invoices.index', icon: Receipt, permission: 'view_invoices' },
      { name: 'Credit Notes', href: 'finance.credit-notes.index', icon: Receipt, permission: 'view_credit_notes' },
      { name: 'Bills (AP)', href: 'finance.bills.index', icon: Receipt, permission: 'view_bills' },
      { name: 'Debit Notes', href: 'finance.debit-notes.index', icon: Receipt, permission: 'view_debit_notes' },
      { name: 'Payments', href: 'finance.payments.index', icon: CreditCard, permission: 'view_payments' },
      { name: 'Banks', href: 'finance.banks.index', icon: Landmark, permission: 'view_banks' },
      { name: 'Bank Accounts', href: 'finance.bank-accounts.index', icon: Landmark, permission: 'view_bank_accounts' },
      { name: 'Bank Transactions', href: 'finance.bank-transactions.index', icon: CreditCard, permission: 'view_bank_transactions' },
      { name: 'Bank Reconciliations', href: 'finance.bank-reconciliations.index', icon: CheckCircle, permission: 'view_bank_reconciliations' },
      { name: 'Expense Categories', href: 'finance.expense-categories.index', icon: Layers, permission: 'view_expense_categories' },
      { name: 'Expenses', href: 'finance.expenses.index', icon: Wallet, permission: 'view_expenses' },
    ],
  },


    // --------------------------------------------------------------------------
  // 5. Organization & HRM
  // --------------------------------------------------------------------------
  {
    name: 'Organization & HR',
    icon: Building2,
    permission: 'view_organization',
    children: [
      // --- Core Structure ---
      { name: 'Branches', href: 'organization.branches.index', icon: MapPin, permission: 'view_branches' },
      { name: 'Departments', href: 'organization.departments.index', icon: Layers, permission: 'view_departments' },
      { name: 'Employees', href: 'organization.employees.index', icon: Users, permission: 'view_employees' },
      { name: 'Branch Transfers', href: 'organization.branch-transfers.index', icon: ArrowLeftRight, permission: 'view_branch_transfers' },
      
      // --- Daily Operations ---
      { name: 'Attendance', href: 'hr.attendances.index', icon: Clock, permission: 'view_attendance' },
      { name: 'Leave Balances',     href: 'hr.leave-balances.index',   icon: Wallet,   permission: 'view_leave_balances' },
      { name: 'Leave Management', href: 'hr.leave-requests.index', icon: Calendar, permission: 'view_leaves' },
      { name: 'Payroll & Salaries', href: 'hr.employee-salaries.index', icon: Banknote, permission: 'view_salaries' },
      
      // --- HR Master Data / Settings 
      { name: 'Leave Types', href: 'hr.leave-types.index', icon: BriefcaseMedical, permission: 'view_leave_types' },
      { name: 'Holidays', href: 'hr.holidays.index', icon: Calendar, permission: 'view_holidays' },
      { name: 'Working Hours',     href: 'hr.working-hours.index',      icon: Clock,            permission: 'view_working_hours' },
      { name: 'Salary Components', href: 'hr.salary-components.index', icon: Percent, permission: 'view_salary_components' },
    ],
  },

  // --------------------------------------------------------------------------
  // 6. Master Data
  // --------------------------------------------------------------------------
  {
    name: 'Master Data',
    icon: Settings,
    permission: 'view_master_data',
    children: [
      { name: 'Countries', href: 'organization.countries.index', icon: Map, permission: 'view_countries' },
      { name: 'Currencies', href: 'organization.currencies.index', icon: DollarSign, permission: 'view_currencies' },
      { name: 'Locations', href: 'master.locations.index', icon: MapPin, permission: 'view_locations' },
      { name: 'Charge Codes', href: 'master.charge-codes.index', icon: Hash, permission: 'view_charge_codes' },
      { name: 'Tax Rates', href: 'master.tax-rates.index', icon: Percent, permission: 'view_tax_rates' },
      { name: 'Payment Terms', href: 'master.payment-terms.index', icon: Clock, permission: 'view_payment_terms' },
      { name: 'HS Codes', href: 'master.hs-codes.index', icon: FileText, permission: 'view_hs_codes' },
    ],
  },

  // --------------------------------------------------------------------------
  // 7. Approvals
  // --------------------------------------------------------------------------
  {
    name: 'Approvals',
    icon: ClipboardCheck,
    permission: 'view_approvals',
    children: [
      { name: 'Pending Requests', href: 'approval.pending', icon: Clock, permission: 'view_pending_approvals' },
      { name: 'Approval History', href: 'approval.history', icon: History, permission: 'view_approval_history' },
      { name: 'Workflows Setup', href: 'approval.workflows.index', icon: FolderTree, permission: 'manage_workflows' },
    ],
  },

  // --------------------------------------------------------------------------
  // 8. System & Settings
  // --------------------------------------------------------------------------
  {
    name: 'System',
    icon: Settings,
    permission: 'view_system',
    children: [
      { name: 'Tenants', href: 'tenants.index', icon: Building2, permission: 'manage_tenants' },
      { name: 'System Users', href: 'users.index', icon: UserCog, permission: 'manage_users' },
      { name: 'Roles & Permission', href: 'roles.index', icon: Shield, permission: 'manage_permission' },
      { name: 'Document Sequences', href: 'master.number-sequences.index', icon: Hash, permission: 'view_sequences' },
      { name: 'System Settings', href: 'master.settings.index', icon: Settings, permission: 'manage_settings' },
      { name: 'Notifications', href: 'notifications.alerts.index', icon: Bell, permission: 'view_notifications' },
    ],
  },
];