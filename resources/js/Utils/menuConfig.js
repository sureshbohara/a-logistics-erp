import {
  LayoutDashboard, Building2, Users, FileText, ArrowLeftRight, MapPin, Layers, UserCheck,
  Handshake, UserPlus, PhoneCall, FileSpreadsheet, Briefcase, Ship, Truck,
  ShoppingCart, PackageCheck, DollarSign, Landmark, Receipt, CreditCard, Wallet,
  Settings, ShieldCheck, Bell, Calendar, Banknote, Map, Hash, Percent, Clock,
  ClipboardCheck, History, FolderTree, BriefcaseMedical, UserCog, Shield, FileCheck,
  Package, FileMinus, Store, Target, Container, Car, ScrollText, FileInput,
  CalendarDays, Timer, Database, Globe, Warehouse, ShoppingBag, CheckCircle,
  Wallet2, HandCoins, TrendingUp, ReceiptText, Fingerprint, BarChart3, BookOpen, Scale,
} from 'lucide-react';

export const menuItems = [
  {
    name: 'Dashboard',
    href: 'dashboard',
    icon: LayoutDashboard,
    permission: 'view_dashboard',
  },

  {
    name: 'CRM',
    icon: Handshake,
    permission: 'view_crm',
    children: [
      { name: 'Customers', href: 'crm.customers.index', icon: Users, permission: 'view_customers' },
      { name: 'Suppliers', href: 'crm.suppliers.index', icon: Store, permission: 'view_suppliers' },
      { name: 'Leads', href: 'crm.leads.index', icon: Target, permission: 'view_leads' },
      { name: 'Quotations', href: 'crm.customer-quotations.index', icon: FileSpreadsheet, permission: 'view_quotations' },
      { name: 'Follow-ups', href: 'crm.follow-ups.index', icon: PhoneCall, permission: 'view_follow_ups' },
    ],
  },

  {
    name: 'Operations',
    icon: Container,
    permission: 'view_operations',
    children: [
      { name: 'All Jobs', href: 'jobs.index', icon: Briefcase, permission: 'view_jobs' },
      { name: 'Shipments', href: 'shipment.index', icon: Ship, permission: 'view_shipments' },
      { name: 'Customs Cases', href: 'customs.cases.index', icon: FileCheck, permission: 'view_customs' },
      { name: 'Trips', href: 'transport.trips.index', icon: Truck, permission: 'view_trips' },
      { name: 'Carrying Operations', href: 'transport.carrying.index', icon: Package, permission: 'view_carrying' },
      { name: 'Vehicles', href: 'transport.vehicles.index', icon: Car, permission: 'view_vehicles' },
      { name: 'Drivers', href: 'transport.drivers.index', icon: UserCog, permission: 'view_drivers' },
    ],
  },

  {
    name: 'Procurement',
    icon: ShoppingCart,
    permission: 'view_procurement',
    children: [
      { name: 'Purchase Requests', href: 'procurement.purchase-requests.index', icon: FileText, permission: 'view_purchase_requests' },
      { name: 'Supplier Quotations', href: 'procurement.supplier-quotations.index', icon: FileSpreadsheet, permission: 'view_supplier_quotations' },
      { name: 'Purchase Orders', href: 'procurement.purchase-orders.index', icon: ShoppingBag, permission: 'view_purchase_orders' },
      { name: 'Goods Receipts', href: 'procurement.goods-receipts.index', icon: PackageCheck, permission: 'view_goods_receipts' },
      { name: 'Procurement Expenses', href: 'procurement.expenses.index', icon: Wallet, permission: 'view_procurement_expenses' },
    ],
  },

  {
    name: 'Inventory',
    icon: Warehouse,
    permission: 'view_inventory',
    children: [
      { name: 'Stock Overview', href: 'inventory.index', icon: Package, permission: 'view_inventory' },
      { name: 'Warehouses', href: 'inventory.warehouses.index', icon: Building2, permission: 'view_warehouses' },
      { name: 'Material Issues', href: 'inventory.material-issues.index', icon: Package, permission: 'view_material_issues' },
      { name: 'Stock Transfers', href: 'inventory.stock-transfers.index', icon: ArrowLeftRight, permission: 'view_stock_transfers' },
    ],
  },

  {
    name: 'Finance',
    icon: DollarSign,
    permission: 'view_finance',
    children: [
      { name: 'Chart of Accounts', href: 'finance.chart-of-accounts.index', icon: FolderTree, permission: 'view_chart_of_accounts' },
      { name: 'Journal Entries', href: 'finance.journal-entries.index', icon: ScrollText, permission: 'view_journal_entries' },
      { name: 'Invoices (AR)', href: 'finance.invoices.index', icon: Receipt, permission: 'view_invoices' },
      { name: 'Bills (AP)', href: 'finance.bills.index', icon: FileInput, permission: 'view_bills' },
      { name: 'Payments', href: 'finance.payments.index', icon: CreditCard, permission: 'view_payments' },
      { name: 'Expenses', href: 'finance.expenses.index', icon: Banknote, permission: 'view_expenses' },
      { name: 'Banks & Accounts', href: 'finance.bank-accounts.index', icon: Landmark, permission: 'view_bank_accounts' },
      { name: 'Bank Reconciliations', href: 'finance.bank-reconciliations.index', icon: CheckCircle, permission: 'view_bank_reconciliations' },
    ],
  },

  {
    name: 'Organization & HR',
    icon: Building2,
    permission: 'view_organization',
    children: [
      { name: 'Branches', href: 'organization.branches.index', icon: MapPin, permission: 'view_branches' },
      { name: 'Departments', href: 'organization.departments.index', icon: Layers, permission: 'view_departments' },
      { name: 'Employees', href: 'organization.employees.index', icon: Users, permission: 'view_employees' },
      { name: 'Attendance', href: 'hr.attendances.index', icon: Clock, permission: 'view_attendance' },
      { name: 'Leave Management', href: 'hr.leave-requests.index', icon: CalendarDays, permission: 'view_leaves' },
      { name: 'Biometric Devices', href: 'biometric.index', icon: Fingerprint, permission: 'view_biometric' },
      { name: 'Salary Components', href: 'hr.salary-components.index', icon: Wallet2, permission: 'view_salary_components' },
      { name: 'Employee Salaries', href: 'hr.employee-salaries.index', icon: Banknote, permission: 'view_salaries' },
      { name: 'Payroll', href: 'hr.payrolls.index', icon: TrendingUp, permission: 'view_payroll' },
      { name: 'Employee Loans', href: 'hr.employee-loans.index', icon: HandCoins, permission: 'view_employee_loans' },
      { name: 'Reimbursements', href: 'hr.reimbursements.index', icon: ReceiptText, permission: 'view_reimbursements' },
      { name: 'Bank Details', href: 'hr.employee-bank-details.index', icon: Landmark, permission: 'view_employee_bank_details' },
    ],
  },

  {
    name: 'Master Data',
    icon: Database,
    permission: 'view_master_data',
    children: [
      { name: 'Countries', href: 'organization.countries.index', icon: Globe, permission: 'view_countries' },
      { name: 'Currencies', href: 'organization.currencies.index', icon: DollarSign, permission: 'view_currencies' },
      { name: 'Locations', href: 'master.locations.index', icon: MapPin, permission: 'view_locations' },
      { name: 'Charge Codes', href: 'master.charge-codes.index', icon: Hash, permission: 'view_charge_codes' },
      { name: 'Tax Rates', href: 'master.tax-rates.index', icon: Percent, permission: 'view_tax_rates' },
      { name: 'Payment Terms', href: 'master.payment-terms.index', icon: Timer, permission: 'view_payment_terms' },
      { name: 'Number Sequences', href: 'master.number-sequences.index', icon: TrendingUp, permission: 'view_number_sequences' },
      { name: 'Document Manager', href: 'master.documents.index', icon: FileText,},
    ],
  },

  {
    name: 'Reports',
    icon: BarChart3,
    permission: 'view_reports',
    children: [
      { name: 'Job Profitability', href: 'reports.job-profitability.index', icon: TrendingUp, permission: 'view_job_profitability' },
      { name: 'Revenue vs Cost', href: 'reports.revenue-cost.index', icon: BarChart3, permission: 'view_revenue_cost' },
      { name: 'Transport P&L', href: 'reports.transport-pl.index', icon: Truck, permission: 'view_transport_pl' },
      { name: 'Inventory Valuation', href: 'reports.inventory-valuation.index', icon: Warehouse, permission: 'view_inventory_valuation' },
      { name: 'Payroll Summary', href: 'reports.payroll-summary.index', icon: Wallet2, permission: 'view_payroll_summary' },
      { name: 'AR Aging', href: 'reports.receivable-aging.index', icon: ReceiptText, permission: 'view_receivable_aging' },
      { name: 'Attendance Summary', href: 'reports.attendance-summary.index', icon: Clock, permission: 'view_attendance_summary' },
      { name: 'AP Aging', href: 'reports.payable-aging.index', icon: Receipt, permission: 'view_payable_aging' },
      { name: 'Vehicle Utilization', href: 'reports.vehicle-utilization.index', icon: Truck, permission: 'view_vehicle_utilization' },
      { name: 'General Ledger', href: 'reports.general-ledger.index', icon: BookOpen, permission: 'view_general_ledger' },
      { name: 'Trial Balance', href: 'reports.trial-balance.index', icon: Scale, permission: 'view_trial_balance' },
      { name: 'VAT Summary', href: 'reports.vat-summary.index', icon: Receipt, permission: 'view_vat_summary' },
      { name: 'Balance Sheet', href: 'reports.balance-sheet.index', icon: Scale, permission: 'view_balance_sheet' },
      { name: 'Customer Statement', href: 'reports.customer-statement.index', icon: FileText, permission: 'view_customer_statement' },
    ],
  },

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

  {
    name: 'System',
    icon: Settings,
    permission: 'view_system',
    children: [
      { name: 'Tenants', href: 'tenants.index', icon: Building2, permission: 'manage_tenants' },
      { name: 'Users & Roles', href: 'users.index', icon: UserCog, permission: 'manage_users' },
      { name: 'Permission & Roles', href: 'roles.index', icon: UserCog, permission: 'manage_roles' },
      { name: 'Audit Trail', href: 'audit.logs.index', icon: ShieldCheck, permission: 'view_audit_logs' },
      { name: 'Login History', href: 'login-history.index', icon: History, permission: 'view_login_history' },
      { name: 'Notifications', href: 'notifications.alerts.index', icon: Bell, permission: 'view_notifications' },
      { name: 'System Settings', href: 'master.settings.index', icon: Settings, permission: 'manage_settings' },
    ],
  },
];