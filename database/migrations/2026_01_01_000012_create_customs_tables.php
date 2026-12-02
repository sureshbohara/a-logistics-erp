<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customs_cases', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('case_number', 50);
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->nullable()->constrained('shipments')->nullOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->restrictOnDelete();
            $table->string('declaration_number', 100)->nullable();
            $table->enum('declaration_type', ['import', 'export', 'transit', 'bonded'])->default('import');
            $table->string('customs_office', 200)->nullable();
            $table->foreignUuid('country_id')->constrained('countries')->restrictOnDelete();
            $table->date('arrival_date')->nullable();
            $table->date('declaration_date')->nullable();
            $table->date('clearance_date')->nullable();
            $table->enum('status', ['draft', 'documents_pending', 'documents_verified', 'declaration_submitted', 'duty_assessed', 'duty_paid', 'inspection_required', 'inspection_completed', 'cleared', 'released', 'held', 'cancelled'])->default('draft');
            $table->foreignUuid('assigned_employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'case_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('customs_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->constrained('customs_cases')->cascadeOnDelete();
            $table->integer('item_sequence')->default(1);
            $table->text('item_description');
            $table->string('hs_code', 20);
            $table->foreignUuid('hs_code_id')->nullable()->constrained('hs_codes')->nullOnDelete();
            $table->foreignUuid('country_of_origin_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->decimal('quantity', 15, 3);
            $table->string('unit', 30)->default('pcs');
            $table->decimal('unit_value', 15, 2)->default(0);
            $table->decimal('total_value', 15, 2)->default(0);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('gross_weight', 15, 3)->nullable();
            $table->decimal('net_weight', 15, 3)->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['customs_case_id', 'item_sequence']);
        });

        Schema::create('customs_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->constrained('customs_cases')->cascadeOnDelete();
            $table->string('document_type', 100);
            $table->string('document_number', 100)->nullable();
            $table->string('file_key');
            $table->date('issue_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->enum('verification_status', ['pending', 'verified', 'rejected', 'expired'])->default('pending');
            $table->foreignUuid('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('customs_declarations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->constrained('customs_cases')->cascadeOnDelete();
            $table->string('declaration_number', 100);
            $table->date('declaration_date');
            $table->string('customs_reference', 100)->nullable();
            $table->decimal('declared_value', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_declared_value', 15, 2);
            $table->enum('declaration_status', ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'amended'])->default('draft');
            $table->foreignUuid('submitted_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('submitted_at')->nullable();
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('customs_duty_taxes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->constrained('customs_cases')->cascadeOnDelete();
            $table->foreignUuid('customs_item_id')->nullable()->constrained('customs_items')->nullOnDelete();
            $table->string('tax_type', 100);
            $table->string('hs_code', 20)->nullable();
            $table->decimal('taxable_value', 15, 2);
            $table->decimal('tax_rate', 8, 4);
            $table->enum('rate_type', ['percentage', 'fixed', 'specific'])->default('percentage');
            $table->decimal('tax_amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_tax_amount', 15, 2);
            $table->date('calculation_date');
            $table->text('calculation_notes')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('customs_payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->constrained('customs_cases')->cascadeOnDelete();
            $table->string('payment_reference', 100)->nullable();
            $table->string('payment_type', 100);
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('payment_date');
            $table->enum('payment_status', ['pending', 'paid', 'failed', 'refunded'])->default('pending');
            $table->string('payment_method', 50)->nullable();
            $table->string('bank_name')->nullable();
            $table->string('transaction_id', 100)->nullable();
            $table->string('receipt_file_key')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('goods_releases', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('customs_case_id')->unique()->constrained('customs_cases')->cascadeOnDelete();
            $table->string('release_number', 100)->nullable();
            $table->date('release_date');
            $table->foreignUuid('released_by')->constrained('users')->restrictOnDelete();
            $table->string('received_by')->nullable();
            $table->string('received_by_contact', 30)->nullable();
            $table->string('received_by_id_type', 50)->nullable();
            $table->string('received_by_id_number', 100)->nullable();
            $table->text('remarks')->nullable();
            $table->string('release_document_key')->nullable();
            $table->string('signature_file_key')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('goods_releases');
        Schema::dropIfExists('customs_payments');
        Schema::dropIfExists('customs_duty_taxes');
        Schema::dropIfExists('customs_declarations');
        Schema::dropIfExists('customs_documents');
        Schema::dropIfExists('customs_items');
        Schema::dropIfExists('customs_cases');
    }
};