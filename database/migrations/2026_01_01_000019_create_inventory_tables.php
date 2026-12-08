<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
      
        Schema::create('warehouses', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('branch_id')
                ->nullable()
                ->constrained('branches')
                ->nullOnDelete();

            $table->string('warehouse_code', 50);
            $table->string('name', 100);
            $table->string('location', 255)->nullable();

            $table->foreignUuid('manager_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->boolean('is_active')->default(true);

            $table->timestamps();
            $table->softDeletes();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->unique(['tenant_id', 'warehouse_code']);
            $table->index(['tenant_id', 'is_active']);
            $table->index(['tenant_id', 'branch_id']);
        });

     
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->string('item_name', 255);
            $table->string('item_code', 50)->nullable();
            $table->string('category', 100)->nullable();
            $table->string('unit', 30)->default('pcs');
            $table->decimal('current_stock', 15, 3)->default(0);
            $table->decimal('minimum_stock', 15, 3)->default(0);
            $table->decimal('cost_price', 15, 2)->default(0);
            $table->boolean('is_active')->default(true);

            $table->timestamps();
            $table->softDeletes();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->index(['tenant_id', 'warehouse_id', 'item_name']);
        });

    
        Schema::create('inventory_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('inventory_item_id')
                ->constrained('inventory_items')
                ->cascadeOnDelete();

            $table->foreignUuid('warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->enum('transaction_type', [
                'in',
                'out',
                'adjustment',
                'transfer',
            ]);

            $table->decimal('quantity', 15, 3);
            $table->string('reference_type', 50)->nullable();
            $table->uuid('reference_id')->nullable();
            $table->date('transaction_date');
            $table->text('remarks')->nullable();

            $table->timestamps();

            $table->uuid('created_by')->nullable();

            $table->index([
                'tenant_id',
                'inventory_item_id',
                'transaction_date',
            ]);
        });

        Schema::create('material_issues', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('branch_id')
                ->nullable()
                ->constrained('branches')
                ->nullOnDelete();

            $table->foreignUuid('warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->string('issue_number', 50);

            $table->foreignUuid('job_id')
                ->nullable()
                ->constrained('jobs')
                ->nullOnDelete();

            $table->date('issue_date');

            $table->foreignUuid('issued_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignUuid('received_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('reference_type', 50)->nullable();
            $table->uuid('reference_id')->nullable();
            $table->text('purpose')->nullable();

            $table->enum('status', ['draft', 'issued', 'cancelled'])
                ->default('draft');

            $table->text('remarks')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->unique(['tenant_id', 'issue_number']);
            $table->index(['tenant_id', 'status']);
            $table->index(['job_id', 'issue_date']);
        });

    
        Schema::create('material_issue_items', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('material_issue_id')
                ->constrained('material_issues')
                ->cascadeOnDelete();

            $table->foreignUuid('inventory_item_id')
                ->constrained('inventory_items')
                ->restrictOnDelete();

            $table->decimal('quantity', 15, 3);
            $table->decimal('unit_cost', 15, 2)->default(0);
            $table->decimal('total_cost', 15, 2)->default(0);
            $table->text('remarks')->nullable();

            $table->timestamps();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->index('material_issue_id');
            $table->index('inventory_item_id');
        });

  
        Schema::create('stock_transfers', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->string('transfer_number', 50);

            $table->foreignUuid('from_warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->foreignUuid('to_warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->date('transfer_date');

            $table->foreignUuid('transferred_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignUuid('received_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('received_at')->nullable();

            $table->enum('status', [
                'draft',
                'in_transit',
                'received',
                'cancelled',
            ])->default('draft');

            $table->text('remarks')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->unique(['tenant_id', 'transfer_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('stock_transfer_items', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('tenant_id')
                ->constrained('tenants')
                ->cascadeOnDelete();

            $table->foreignUuid('stock_transfer_id')
                ->constrained('stock_transfers')
                ->cascadeOnDelete();

            $table->foreignUuid('inventory_item_id')
                ->constrained('inventory_items')
                ->restrictOnDelete();

            $table->decimal('quantity', 15, 3);
            $table->decimal('received_quantity', 15, 3)->default(0);
            $table->text('remarks')->nullable();

            $table->timestamps();

            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->index('stock_transfer_id');
            $table->index('inventory_item_id');
        });
    }

   
    public function down(): void
    {
   
        Schema::dropIfExists('stock_transfer_items');
        Schema::dropIfExists('material_issue_items');
        Schema::dropIfExists('stock_transfers');
        Schema::dropIfExists('material_issues');
        Schema::dropIfExists('inventory_transactions');
        Schema::dropIfExists('inventory_items');
        Schema::dropIfExists('warehouses');
    }
};