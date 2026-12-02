<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('job_number', 50);
            $table->foreignUuid('customer_id')->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('customer_quotation_id')->nullable()->constrained('customer_quotations')->nullOnDelete();
            $table->string('service_type', 100);
            $table->string('job_title');
            $table->text('description')->nullable();
            $table->foreignUuid('origin_country_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->foreignUuid('destination_country_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->text('origin_address')->nullable();
            $table->text('destination_address')->nullable();
            $table->string('shipment_mode', 50)->nullable();
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->foreignUuid('assigned_employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignUuid('sales_person_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->decimal('estimated_revenue', 15, 2)->default(0);
            $table->decimal('estimated_cost', 15, 2)->default(0);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->date('job_date');
            $table->date('expected_completion_date')->nullable();
            $table->date('actual_completion_date')->nullable();
            $table->enum('status', ['draft', 'open', 'in_progress', 'pending_approval', 'completed', 'closed', 'cancelled'])->default('draft');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'job_number']);
            $table->index(['tenant_id', 'status']);
            $table->index(['tenant_id', 'customer_id']);
        });

        Schema::table('customer_quotations', function (Blueprint $table) {
            $table->foreign('converted_job_id')->references('id')->on('jobs')->nullOnDelete();
        });

        Schema::create('job_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->restrictOnDelete();
            $table->foreignUuid('department_id')->constrained('departments')->restrictOnDelete();
            $table->foreignUuid('assigned_by')->constrained('users')->restrictOnDelete();
            $table->string('assignment_type', 50);
            $table->timestamp('assigned_at')->useCurrent();
            $table->date('due_date')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->enum('status', ['pending', 'in_progress', 'completed', 'cancelled'])->default('pending');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'status']);
        });

        Schema::create('job_status_histories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->string('previous_status', 50)->nullable();
            $table->string('new_status', 50);
            $table->foreignUuid('changed_by')->constrained('users')->restrictOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamp('changed_at')->useCurrent();
            $table->index(['job_id', 'changed_at']);
        });

        Schema::create('job_services', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('charge_code_id')->nullable()->constrained('charge_codes')->nullOnDelete();
            $table->string('service_name');
            $table->string('service_code', 50);
            $table->foreignUuid('department_id')->constrained('departments')->restrictOnDelete();
            $table->decimal('estimated_cost', 15, 2)->default(0);
            $table->decimal('actual_cost', 15, 2)->default(0);
            $table->decimal('selling_price', 15, 2)->default(0);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->string('status', 50)->default('pending');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'department_id']);
        });

        Schema::create('job_notes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->restrictOnDelete();
            $table->string('note_type', 50)->default('internal');
            $table->text('note');
            $table->boolean('is_internal')->default(true);
            $table->boolean('is_pinned')->default(false);
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'note_type']);
        });

        Schema::create('job_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->string('document_type', 100);
            $table->string('document_name');
            $table->string('file_key');
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('mime_type', 100);
            $table->integer('version')->default(1);
            $table->foreignUuid('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('uploaded_at')->useCurrent();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'document_type']);
        });

        Schema::create('job_closures', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->unique()->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('closed_by')->constrained('users')->restrictOnDelete();
            $table->date('closure_date');
            $table->boolean('finance_verified')->default(false);
            $table->boolean('operations_verified')->default(false);
            $table->decimal('total_revenue', 15, 2)->default(0);
            $table->decimal('total_cost', 15, 2)->default(0);
            $table->decimal('profit', 15, 2)->default(0);
            $table->decimal('outstanding_amount', 15, 2)->default(0);
            $table->text('closure_remarks')->nullable();
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('job_costs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->string('cost_category', 100);
            $table->string('source_module', 100);
            $table->uuid('source_record_id')->nullable();
            $table->string('source_record_type')->nullable();
            $table->text('description');
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('transaction_date');
            $table->enum('status', ['pending', 'approved', 'posted', 'cancelled'])->default('pending');
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'cost_category']);
        });

        Schema::create('job_revenues', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->string('revenue_type', 100);
            $table->uuid('source_record_id')->nullable();
            $table->string('source_record_type')->nullable();
            $table->text('description');
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('transaction_date');
            $table->enum('status', ['pending', 'approved', 'posted', 'cancelled'])->default('pending');
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'revenue_type']);
        });

        Schema::create('job_checklists', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->string('checklist_name');
            $table->foreignUuid('department_id')->constrained('departments')->restrictOnDelete();
            $table->boolean('is_required')->default(true);
            $table->string('status', 50)->default('pending');
            $table->foreignUuid('completed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['job_id', 'department_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_checklists');
        Schema::dropIfExists('job_revenues');
        Schema::dropIfExists('job_costs');
        Schema::dropIfExists('job_closures');
        Schema::dropIfExists('job_documents');
        Schema::dropIfExists('job_notes');
        Schema::dropIfExists('job_services');
        Schema::dropIfExists('job_status_histories');
        Schema::dropIfExists('job_assignments');
        Schema::table('customer_quotations', fn (Blueprint $t) => $t->dropForeign(['converted_job_id']));
        Schema::dropIfExists('jobs');
    }
};