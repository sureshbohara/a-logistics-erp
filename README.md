# Logiify ERP (formerly A-Logistics ERP)

A comprehensive, multi-tenant, and highly scalable ERP (Enterprise Resource Planning) system built specifically for **Logistics, Freight Forwarding, Construction, and Supply Chain Management**. Designed to seamlessly manage Operations, Finance, CRM, Procurement, Inventory, and Human Resources.

![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel)
![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php)
![Inertia](https://img.shields.io/badge/Inertia.js-9553E9?style=for-the-badge&logo=inertia)

---

## Tech Stack

- **Backend:** Laravel 11 (PHP 8.2+) with strict OOP, Service Layer Pattern, and MVC architecture.
- **Frontend:** React 18, Inertia.js, Tailwind CSS, Vite.
- **Database:** SQLite (Local Demo) / MySQL or PostgreSQL (Production).
- **State Management:** Inertia.js (SPA-like experience without API complexity).
- **UI/UX:** Lucide React Icons, Dark/Light Mode Support, Fully Responsive Design.
- **Background Jobs:** Laravel Queues & Scheduler (Supervisor/Cron).

---

##  Key Features

### 🚛 1. Operations & Logistics (Core)
- **Job Management:** End-to-end job tracking with linked customers, shipments, and customs cases.
- **Shipments & Customs:** Real-time shipment status tracking and Customs Clearance workflow management.
- **Transport Management:** Vehicle fleet management, Driver profiles, Trip/Carrying operations, and Fuel tracking.

### 💰 2. Finance & Accounting
- **Chart of Accounts:** Hierarchical structure (Assets, Liabilities, Equity, Revenue, Expenses).
- **Journal Entries:** Double-entry accounting with automatic Debit/Credit balancing and Reversal functionality.
- **AR/AP Management:** Invoices (Customer) and Bills (Supplier) with dynamic line-item editors and tax calculations.
- **Payments & Banking:** Bank Accounts, Transactions, and Bank Reconciliation workflows.
- **Advanced Reports:** Trial Balance, Balance Sheet, VAT Summary, and Customer Statements.

### 📦 3. Procurement & Inventory
- **Purchase Workflow:** Purchase Requests → Supplier Quotations → Purchase Orders → Goods Receipts.
- **Inventory Control:** Multi-warehouse stock management, real-time stock movements, and low-stock threshold alerts.

### 🤝 4. CRM (Customer Relationship Management)
- Comprehensive Customer & Supplier directories with credit limit tracking.
- Lead Management & Follow-up scheduling.
- Quotation generation and seamless conversion to Jobs/Invoices.

### 👥 5. Human Resource Management (HRM)
- Organization structure: Branches, Departments, and Designations.
- Employee lifecycle management with document uploads.
- Daily Attendance tracking and Leave Management (Types, Balances, Approvals).
- Payroll & Salary component configuration.

### 🔔 6. Smart Notifications & Automation
- **In-App Alerts:** Real-time Bell icon notifications for Job Assignments, Approvals, and Deadlines.
- **Email Logging:** Centralized tracking of all sent/failed system emails.
- **Automated Cron Jobs:** Daily summaries, overdue invoice alerts, and vehicle document expiry warnings.

### 📁 7. Centralized Document Manager
- Unified repository for all uploaded files (Invoices, Trip Sheets, Customs Docs).
- Advanced filtering by Module, File Type, and Date Range.
- Inline Preview and Secure Download capabilities.

### 📊 8. Smart Dashboard & Analytics
- Real-time business analytics (Total Active Jobs, Monthly Revenue, Pending Invoices).
- Interactive Monthly Revenue Charts (Dynamic scaling).
- Critical Alerts (Low Stock, Pending Approvals, In-Transit Shipments).
- Live Activity Feed merging recent system actions chronologically.

### ⚙️ 9. System & Utilities
- **Multi-Tenancy:** Strict tenant-level data isolation using Global Scopes and Traits (`HasTenantAndAudit`).
- **Role-Based Access Control (RBAC):** Granular permission management for Users and Roles.
- **Global Search:** Lightning-fast `Cmd/Ctrl + K` command palette to search across the entire system.
- **Audit Trails:** Automatic tracking of `created_by`, `updated_by`, IP addresses, and Old vs. New values for all critical records.
- **Auto-Numbering:** Dynamic document sequencing (e.g., `INV-2024-0001`, `JE-2024-0001`).

---

## Architecture Highlights

- **Service Layer Pattern:** Business logic is decoupled from Controllers (e.g., `JournalEntryService`, `InvoiceService`), ensuring clean, testable, and reusable code.
- **Database Transactions:** Critical operations are wrapped in `DB::transaction()` to guarantee data integrity and prevent partial saves.
- **Eloquent Optimization:** Heavy use of Eager Loading (`with()`) to prevent N+1 query problems.
- **Form Requests:** Strict, centralized validation and authorization rules for all incoming data.
- **Reusable UI Components:** Modular React components (e.g., `LineItemsEditor`, `JournalLinesEditor`, `FormInput`) for consistent UX and rapid development.

---

## Installation & Local Setup

Follow these steps to run the project locally for a demo:

### 1. Prerequisites
Ensure you have installed:
- PHP 8.2+ & Composer
- Node.js 18+ & NPM
- SQLite or MySQL

### 2. Clone & Install Dependencies
```bash
git clone https://github.com/sureshbohara/a-logistics-erp.git
cd a-logistics-erp

composer install
npm install