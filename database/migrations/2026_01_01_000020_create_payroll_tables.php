<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Payroll Runs ───────────────────────────────────────
        Schema::create('payroll_runs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('payroll_number', 50);
            $table->integer('month');
            $table->integer('year');
            $table->date('payment_date');
            $table->decimal('total_gross', 18, 2)->default(0);
            $table->decimal('total_deduction', 18, 2)->default(0);
            $table->decimal('total_net', 18, 2)->default(0);
            $table->enum('status', ['draft', 'processing', 'processed', 'paid', 'cancelled'])->default('draft');
            $table->foreignUuid('journal_entry_id')->nullable()->constrained('journal_entries')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            
            $table->unique(['tenant_id', 'payroll_number']);
            
            $table->unique(['tenant_id', 'branch_id', 'month', 'year']);
        });

        // ── Payroll Items ──────────────────────────────────────
        Schema::create('payroll_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('payroll_run_id')->constrained('payroll_runs')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->decimal('basic_salary', 18, 2)->default(0);
            $table->decimal('total_earnings', 18, 2)->default(0);
            $table->decimal('total_deductions', 18, 2)->default(0);
            $table->decimal('gross_salary', 18, 2)->default(0);
            $table->decimal('net_salary', 18, 2)->default(0);
            $table->decimal('overtime_amount', 18, 2)->default(0);
            $table->decimal('leave_encashment', 18, 2)->default(0);
            $table->decimal('loan_deduction', 18, 2)->default(0);
            $table->decimal('advance_deduction', 18, 2)->default(0);
            $table->decimal('tax_amount', 18, 2)->default(0);
            $table->decimal('present_days', 5, 2)->default(0);
            $table->decimal('leave_days', 5, 2)->default(0);
            $table->decimal('holiday_days', 5, 2)->default(0);
            $table->decimal('absent_days', 5, 2)->default(0);
            $table->decimal('half_days', 5, 2)->default(0);
            $table->decimal('overtime_hours', 8, 2)->default(0);
            $table->enum('payment_status', ['pending', 'paid'])->default('pending');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['payroll_run_id', 'employee_id']);
        });

        // ── Payroll Item Components ────────────────────────────
        Schema::create('payroll_item_components', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('payroll_item_id')->constrained('payroll_items')->cascadeOnDelete();
            $table->foreignUuid('salary_component_id')->constrained('salary_components')->restrictOnDelete();
            $table->string('component_name');
            $table->enum('component_type', ['earning', 'deduction']);
            $table->decimal('amount', 18, 2);
            $table->timestamps();
        });

        // ── Employee Loans ─────────────────────────────────────
        Schema::create('employee_loans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('loan_number', 50);
            $table->enum('loan_type', ['loan', 'advance'])->default('loan');
            $table->decimal('principal_amount', 18, 2);
            $table->decimal('interest_rate', 5, 2)->default(0);
            $table->integer('installment_count');
            $table->decimal('installment_amount', 18, 2);
            $table->decimal('paid_amount', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2);
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->enum('status', ['pending', 'active', 'completed', 'cancelled'])->default('pending');
            $table->text('reason')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'loan_number']);
        });

        // ── Loan Installments ──────────────────────────────────
        Schema::create('employee_loan_installments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('employee_loan_id')->constrained('employee_loans')->cascadeOnDelete();
            $table->integer('installment_number');
            $table->date('due_date');
            $table->decimal('amount', 18, 2);
            $table->decimal('paid_amount', 18, 2)->default(0);
            $table->enum('status', ['pending', 'paid', 'overdue'])->default('pending');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });

        // ── Reimbursements ─────────────────────────────────────
        Schema::create('employee_reimbursements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('reimbursement_number', 50);
            $table->string('reimbursement_type', 50);
            $table->decimal('amount', 18, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('base_amount', 18, 2);
            $table->date('expense_date');
            $table->text('description')->nullable();
            $table->string('receipt_file_key')->nullable();
            $table->enum('status', ['draft', 'pending', 'approved', 'rejected', 'paid'])->default('draft');
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->foreignUuid('payroll_run_id')->nullable()->constrained('payroll_runs')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'reimbursement_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_reimbursements');
        Schema::dropIfExists('employee_loan_installments');
        Schema::dropIfExists('employee_loans');
        Schema::dropIfExists('payroll_item_components');
        Schema::dropIfExists('payroll_items');
        Schema::dropIfExists('payroll_runs');
    }
};