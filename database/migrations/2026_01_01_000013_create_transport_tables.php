<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('vehicle_number', 30);
            $table->string('vehicle_type', 50);
            $table->string('vehicle_category', 50)->nullable();
            $table->string('brand', 100)->nullable();
            $table->string('model', 100)->nullable();
            $table->integer('manufacture_year')->nullable();
            $table->string('chassis_number', 100)->nullable();
            $table->string('engine_number', 100)->nullable();
            $table->decimal('capacity_kg', 15, 2)->nullable();
            $table->decimal('capacity_cbm', 15, 3)->nullable();
            $table->date('registration_date')->nullable();
            $table->date('registration_expiry')->nullable();
            $table->date('insurance_expiry')->nullable();
            $table->date('fitness_certificate_expiry')->nullable();
            $table->enum('ownership_type', ['owned', 'rented', 'leased', 'attached'])->default('owned');
            $table->string('owner_name')->nullable();
            $table->string('owner_contact', 30)->nullable();
            $table->enum('status', ['active', 'inactive', 'maintenance', 'retired'])->default('active');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'vehicle_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('drivers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->string('driver_code', 50);
            $table->string('driver_name');
            $table->string('phone', 30);
            $table->string('alternate_phone', 30)->nullable();
            $table->text('address')->nullable();
            $table->string('license_number', 100);
            $table->string('license_category', 50)->nullable();
            $table->date('license_issue_date')->nullable();
            $table->date('license_expiry');
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact', 30)->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->decimal('salary', 15, 2)->nullable();
            $table->enum('employment_type', ['full_time', 'part_time', 'contract', 'trip_basis'])->default('full_time');
            $table->enum('status', ['active', 'inactive', 'suspended', 'terminated'])->default('active');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'driver_code']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('trips', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('trip_number', 50);
            $table->foreignUuid('job_id')->nullable()->constrained('jobs')->nullOnDelete();
            $table->foreignUuid('shipment_id')->nullable()->constrained('shipments')->nullOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->restrictOnDelete();
            $table->foreignUuid('driver_id')->constrained('drivers')->restrictOnDelete();
            $table->foreignUuid('helper_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->string('origin');
            $table->string('destination');
            $table->string('route_details')->nullable();
            $table->timestamp('start_date')->nullable();
            $table->timestamp('expected_end_date')->nullable();
            $table->timestamp('actual_end_date')->nullable();
            $table->decimal('starting_odometer', 15, 2)->nullable();
            $table->decimal('ending_odometer', 15, 2)->nullable();
            $table->decimal('distance_km', 15, 2)->nullable();
            $table->decimal('cargo_weight', 15, 2)->nullable();
            $table->integer('cargo_packages')->nullable();
            $table->enum('trip_type', ['single', 'round_trip', 'multi_drop'])->default('single');
            $table->enum('status', ['scheduled', 'in_progress', 'paused', 'completed', 'cancelled'])->default('scheduled');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'trip_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('trip_stops', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('trip_id')->constrained('trips')->cascadeOnDelete();
            $table->integer('sequence');
            $table->enum('stop_type', ['pickup', 'delivery', 'fuel', 'rest', 'checkpoint', 'other']);
            $table->string('location_name');
            $table->text('address')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('contact_phone', 30)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamp('planned_arrival')->nullable();
            $table->timestamp('actual_arrival')->nullable();
            $table->timestamp('departure_time')->nullable();
            $table->integer('waiting_minutes')->nullable();
            $table->enum('status', ['pending', 'arrived', 'in_progress', 'completed', 'skipped'])->default('pending');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['trip_id', 'sequence']);
        });

         Schema::create('trip_status_histories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('trip_id')->constrained('trips')->cascadeOnDelete(); 
            $table->string('previous_status')->nullable();
            $table->string('new_status');
            $table->foreignUuid('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamp('changed_at');
            $table->timestamps();
        });

        Schema::create('vehicle_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->foreignUuid('driver_id')->constrained('drivers')->restrictOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('trips')->nullOnDelete();
            $table->foreignUuid('assigned_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('released_at')->nullable();
            $table->enum('status', ['active', 'released', 'cancelled'])->default('active');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('fuel_records', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->restrictOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('trips')->nullOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->string('fuel_type', 30);
            $table->decimal('quantity_liters', 10, 2);
            $table->decimal('price_per_liter', 10, 2);
            $table->decimal('total_amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('odometer_reading', 15, 2);
            $table->decimal('fuel_efficiency', 8, 2)->nullable();
            $table->date('fuel_date');
            $table->string('supplier_name')->nullable();
            $table->string('fuel_station', 200)->nullable();
            $table->string('receipt_number', 100)->nullable();
            $table->string('receipt_file_key')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('vehicle_maintenances', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->restrictOnDelete();
            $table->string('maintenance_type', 100);
            $table->text('description')->nullable();
            $table->string('service_provider', 200)->nullable();
            $table->date('maintenance_date');
            $table->date('next_service_date')->nullable();
            $table->integer('next_service_km')->nullable();
            $table->decimal('odometer_reading', 15, 2)->nullable();
            $table->decimal('total_cost', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->string('invoice_number', 100)->nullable();
            $table->string('invoice_file_key')->nullable();
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled'])->default('scheduled');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('transportation_expenses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('job_id')->nullable()->constrained('jobs')->nullOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('trips')->nullOnDelete();
            $table->string('expense_type', 100);
            $table->text('description')->nullable();
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('expense_date');
            $table->string('receipt_number', 100)->nullable();
            $table->string('receipt_file_key')->nullable();
            $table->foreignUuid('incurred_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected', 'posted'])->default('pending');
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('carrying_operations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('carrying_number', 50);
            $table->foreignUuid('job_id')->nullable()->constrained('jobs')->nullOnDelete();
            $table->foreignUuid('shipment_id')->nullable()->constrained('shipments')->nullOnDelete();
            $table->text('cargo_description');
            $table->integer('package_count')->nullable()->default(0);
            $table->decimal('total_weight', 15, 3)->nullable()->default(0);
            $table->decimal('total_volume_cbm', 15, 3)->nullable();
            $table->string('origin');
            $table->string('destination')->nullable();
            $table->foreignUuid('assigned_team_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->foreignUuid('assigned_vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $table->timestamp('start_date')->nullable();
            $table->timestamp('completion_date')->nullable();
            $table->enum('operation_type', ['loading', 'unloading', 'shifting', 'stacking', 'palletizing'])->default('loading');
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled'])->default('scheduled');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'carrying_number']);
        });

        Schema::create('carrying_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('carrying_operation_id')->constrained('carrying_operations')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->restrictOnDelete();
            $table->foreignUuid('assigned_by')->constrained('users')->restrictOnDelete();
            $table->string('assignment_role', 50);
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->decimal('hours_worked', 8, 2)->nullable();
            $table->decimal('rate_per_hour', 10, 2)->nullable();
            $table->decimal('total_amount', 15, 2)->nullable();
            $table->enum('status', ['assigned', 'in_progress', 'completed', 'cancelled'])->default('assigned');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('carrying_expenses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('carrying_operation_id')->constrained('carrying_operations')->cascadeOnDelete();
            $table->foreignUuid('job_id')->nullable()->constrained('jobs')->nullOnDelete();
            $table->string('expense_type', 100);
            $table->text('description')->nullable();
            $table->decimal('quantity', 15, 3)->nullable();
            $table->string('unit', 30)->nullable();
            $table->decimal('unit_cost', 15, 2)->nullable();
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('expense_date');
            $table->string('receipt_file_key')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('carrying_expenses');
        Schema::dropIfExists('carrying_assignments');
        Schema::dropIfExists('carrying_operations');
        Schema::dropIfExists('transportation_expenses');
        Schema::dropIfExists('vehicle_maintenances');
        Schema::dropIfExists('fuel_records');
        Schema::dropIfExists('vehicle_assignments');
        Schema::dropIfExists('trip_stops');
        Schema::dropIfExists('trips');
        Schema::dropIfExists('trip_status_histories');
        Schema::dropIfExists('drivers');
        Schema::dropIfExists('vehicles');
    }
};