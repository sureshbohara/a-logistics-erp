# 🚀 A-Logistics ERP System

A comprehensive, multi-tenant, and highly scalable ERP (Enterprise Resource Planning) system built specifically for **Logistics, Freight Forwarding, Construction, and Supply Chain Management**. Designed to seamlessly manage Operations, Finance, CRM, Procurement, Inventory, and Human Resources.

![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel)
![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php)

---

## 🛠️ Tech Stack

- **Backend:** Laravel 11/12 (PHP 8.2+) with strict OOP & MVC architecture.
- **Frontend:** React 18, Inertia.js, Tailwind CSS, Vite.
- **Database:** SQLite (Local Demo) / MySQL (Production).
- **State Management:** Inertia.js (SPA-like experience without API complexity).
- **UI/UX:** Lucide React Icons, Dark/Light Mode Support, Fully Responsive Design.

---

## ✨ Key Features

### 🚛 1. Operations & Logistics (Core)
- **Job Management:** End-to-end job tracking with linked customers, shipments, and customs cases.
- **Shipments & Customs:** Real-time shipment status tracking and Customs Clearance workflow management.
- **Transport Management:** Vehicle fleet management, Driver profiles, and Trip/Carrying operations.

### 💰 2. Finance & Accounting
- **Chart of Accounts:** Hierarchical structure (Assets, Liabilities, Equity, Revenue, Expenses).
- **Journal Entries:** Double-entry accounting with automatic Debit/Credit balancing and **Reversal** functionality.
- **AR/AP Management:** Invoices (Customer) and Bills (Supplier) with dynamic line-item editors and tax calculations.
- **Payments & Banking:** Bank Accounts, Bank Transactions, and Bank Reconciliation workflows.
- **Expense Management:** Categorized employee expenses with multi-level approval workflows.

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

### 📊 6. Smart Dashboard & Analytics
- Real-time business analytics (Total Active Jobs, Monthly Revenue, Pending Invoices).
- Interactive Monthly Revenue Charts (Dynamic scaling).
- Critical Alerts (Low Stock, Pending Approvals, In-Transit Shipments).
- Live Activity Feed merging recent Jobs and Invoices chronologically.

### ⚙️ 7. System & Utilities
- **Multi-Tenancy:** Strict tenant-level data isolation using Global Scopes and Traits (`HasTenantAndAudit`).
- **Role-Based Access Control (RBAC):** Granular permission management for Users and Roles.
- **Global Search:** Lightning-fast `Cmd/Ctrl + K` command palette to search across Jobs, Invoices, Customers, and Accounts.
- **Audit Trails:** Automatic tracking of `created_by`, `updated_by`, and timestamps for all critical records.
- **Auto-Numbering:** Dynamic document sequencing (e.g., `INV-2024-0001`, `JE-2024-0001`).

---

## 🏗️ Architecture Highlights

- **Service Layer Pattern:** Business logic is decoupled from Controllers (e.g., `JournalEntryService`, `InvoiceService`), ensuring clean, testable, and reusable code.
- **Database Transactions:** Critical operations (like creating an Invoice with multiple lines or Reversing a Journal Entry) are wrapped in `DB::transaction()` to guarantee data integrity and prevent partial saves.
- **Eloquent Optimization:** Heavy use of Eager Loading (`with()`) to prevent N+1 query problems.
- **Form Requests:** Strict, centralized validation and authorization rules for all incoming data.
- **Reusable UI Components:** Modular React components (e.g., `LineItemsEditor`, `JournalLinesEditor`, `FormInput`) for consistent UX and rapid development.

---

## 🚀 Installation & Local Setup

Follow these steps to run the project locally for a demo:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sureshbohara/a-logistics-erp.git
   cd a-logistics-erp