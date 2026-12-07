<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->constrained('branches')->restrictOnDelete();
            $table->string('shipment_number', 50);
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->enum('shipment_mode', ['air', 'sea', 'land', 'multimodal']);
            $table->foreignUuid('customer_id')->constrained('customers')->restrictOnDelete();
            $table->string('shipper_name')->nullable();
            $table->string('shipper_contact')->nullable();
            $table->text('shipper_address')->nullable();
            $table->string('consignee_name')->nullable();
            $table->string('consignee_contact')->nullable();
            $table->text('consignee_address')->nullable();
            $table->foreignUuid('origin_country_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->foreignUuid('destination_country_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->foreignUuid('origin_location_id')->nullable()->constrained('locations')->nullOnDelete();
            $table->foreignUuid('destination_location_id')->nullable()->constrained('locations')->nullOnDelete();
            $table->string('origin_location_name')->nullable();
            $table->string('destination_location_name')->nullable();
            $table->text('cargo_description')->nullable();
            $table->integer('total_packages')->default(0);
            $table->decimal('gross_weight', 15, 3)->default(0);
            $table->decimal('net_weight', 15, 3)->nullable();
            $table->decimal('chargeable_weight', 15, 3)->nullable();
            $table->decimal('volume_cbm', 15, 3)->nullable();
            $table->string('incoterm', 20)->nullable();
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('declared_value', 15, 2)->nullable();
            $table->timestamp('estimated_departure')->nullable();
            $table->timestamp('estimated_arrival')->nullable();
            $table->timestamp('actual_departure')->nullable();
            $table->timestamp('actual_arrival')->nullable();
            $table->enum('status', ['draft', 'booked', 'in_transit', 'arrived', 'customs_hold', 'delivered', 'cancelled'])->default('draft');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'shipment_number']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('shipment_status_histories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->string('previous_status', 50)->nullable();
            $table->string('new_status', 50);
            $table->foreignUuid('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamp('changed_at');
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();

            $table->index(['shipment_id', 'changed_at']);
        });

        Schema::create('shipment_routes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->integer('sequence');
            $table->string('transport_mode', 50);
            $table->foreignUuid('origin_location_id')->nullable()->constrained('locations')->nullOnDelete();
            $table->foreignUuid('destination_location_id')->nullable()->constrained('locations')->nullOnDelete();
            $table->string('origin')->nullable();
            $table->string('destination')->nullable();
            $table->timestamp('departure_date')->nullable();
            $table->timestamp('arrival_date')->nullable();
            $table->foreignUuid('carrier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->string('carrier_reference', 100)->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['shipment_id', 'sequence']);
        });

        Schema::create('shipment_bookings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->string('booking_number', 100);
            $table->foreignUuid('carrier_id')->constrained('suppliers')->restrictOnDelete();
            $table->string('carrier_reference', 100)->nullable();
            $table->date('booking_date');
            $table->timestamp('departure_date')->nullable();
            $table->timestamp('arrival_date')->nullable();
            $table->string('origin_port')->nullable();
            $table->string('destination_port')->nullable();
            $table->string('origin_airport', 10)->nullable();
            $table->string('destination_airport', 10)->nullable();
            $table->enum('booking_status', ['pending', 'confirmed', 'cancelled', 'completed'])->default('pending');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('air_freight_details', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->unique()->constrained('shipments')->cascadeOnDelete();
            $table->string('airline_name');
            $table->string('airline_code', 20)->nullable();
            $table->string('awb_number', 50)->nullable();
            $table->string('master_awb_number', 50)->nullable();
            $table->string('house_awb_number', 50)->nullable();
            $table->string('flight_number', 30)->nullable();
            $table->string('airport_of_departure', 10)->nullable();
            $table->string('airport_of_destination', 10)->nullable();
            $table->decimal('chargeable_weight', 15, 3)->nullable();
            $table->decimal('weight_charge', 15, 2)->nullable();
            $table->decimal('valuation_charge', 15, 2)->nullable();
            $table->timestamp('flight_date')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('sea_freight_details', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->unique()->constrained('shipments')->cascadeOnDelete();
            $table->string('shipping_line');
            $table->string('vessel_name')->nullable();
            $table->string('voyage_number', 50)->nullable();
            $table->string('bill_of_lading_number', 100)->nullable();
            $table->string('master_bl_number', 100)->nullable();
            $table->string('house_bl_number', 100)->nullable();
            $table->integer('container_count')->nullable()->default(0); 
            $table->string('container_type', 30)->nullable();
            $table->string('loading_port');
            $table->string('discharge_port');
            $table->string('transit_port')->nullable();
            $table->timestamp('etd')->nullable();
            $table->timestamp('eta')->nullable();
            $table->timestamp('atd')->nullable();
            $table->timestamp('ata')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('land_freight_details', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->unique()->constrained('shipments')->cascadeOnDelete();
            $table->string('carrier_name');
            $table->string('vehicle_number', 30)->nullable();
            $table->string('driver_name')->nullable();
            $table->string('driver_phone', 30)->nullable();
            $table->string('driver_license', 50)->nullable();
            $table->string('consignment_number', 100)->nullable();
            $table->string('lr_number', 100)->nullable();
            $table->string('border_point')->nullable();
            $table->text('route_details')->nullable();
            $table->timestamp('departure_date')->nullable();
            $table->timestamp('arrival_date')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('shipment_containers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->string('container_number', 30);
            $table->string('container_type', 30);
            $table->string('seal_number', 50)->nullable();
            $table->string('size', 20)->nullable();
            $table->decimal('tare_weight', 15, 3)->nullable();
            $table->decimal('gross_weight', 15, 3)->nullable();
            $table->decimal('max_payload', 15, 3)->nullable();
            $table->enum('status', ['empty', 'loaded', 'in_transit', 'at_port', 'delivered', 'returned'])->default('empty');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['shipment_id', 'container_number']);
        });

        Schema::create('shipment_packages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->foreignUuid('container_id')->nullable()->constrained('shipment_containers')->nullOnDelete();
            $table->string('package_type', 50);
            $table->integer('quantity')->default(1);
            $table->string('package_mark', 100)->nullable();
            $table->decimal('length', 10, 2)->nullable();
            $table->decimal('width', 10, 2)->nullable();
            $table->decimal('height', 10, 2)->nullable();
            $table->decimal('weight', 15, 3)->default(0);
            $table->decimal('volume_cbm', 15, 3)->nullable();
            $table->text('description')->nullable();
            $table->string('hs_code', 20)->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('shipment_trackings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->string('tracking_number', 100)->nullable();
            $table->string('event_type', 100);
            $table->string('status', 50);
            $table->string('location')->nullable();
            $table->string('country')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->text('description')->nullable();
            $table->timestamp('event_date');
            $table->string('source', 100)->nullable();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->index(['shipment_id', 'event_date']);
        });

        Schema::create('freight_costs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->foreignUuid('job_id')->constrained('jobs')->cascadeOnDelete();
            $table->foreignUuid('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->string('cost_type', 100);
            $table->text('description')->nullable();
            $table->decimal('amount', 15, 2);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->decimal('exchange_rate', 16, 6)->default(1);
            $table->decimal('base_amount', 15, 2);
            $table->date('cost_date');
            $table->string('invoice_number', 100)->nullable();
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->enum('status', ['pending', 'approved', 'invoiced', 'paid', 'cancelled'])->default('pending');
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('shipment_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('shipment_id')->constrained('shipments')->cascadeOnDelete();
            $table->string('document_type', 100);
            $table->string('document_number', 100)->nullable();
            $table->string('document_name');
            $table->string('file_key');
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('mime_type', 100);
            $table->date('issue_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->foreignUuid('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('uploaded_at')->useCurrent();
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });

        Schema::create('freight_rates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->enum('shipment_mode', ['air', 'sea', 'land', 'multimodal']);
            $table->foreignUuid('origin_location_id')->constrained('locations')->restrictOnDelete();
            $table->foreignUuid('destination_location_id')->constrained('locations')->restrictOnDelete();
            $table->string('container_type', 30)->nullable();
            $table->enum('rate_basis', ['per_kg', 'per_cbm', 'per_container', 'per_shipment', 'per_trip']);
            $table->decimal('rate', 15, 4);
            $table->decimal('min_charge', 15, 2)->default(0);
            $table->foreignUuid('currency_id')->constrained('currencies')->restrictOnDelete();
            $table->integer('transit_days')->nullable();
            $table->date('valid_from');
            $table->date('valid_to')->nullable();
            $table->boolean('is_active')->default(true);
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('freight_rates');
        Schema::dropIfExists('shipment_documents');
        Schema::dropIfExists('freight_costs');
        Schema::dropIfExists('shipment_trackings');
        Schema::dropIfExists('shipment_packages');
        Schema::dropIfExists('shipment_containers');
        Schema::dropIfExists('land_freight_details');
        Schema::dropIfExists('sea_freight_details');
        Schema::dropIfExists('air_freight_details');
        Schema::dropIfExists('shipment_bookings');
        Schema::dropIfExists('shipment_routes');
        Schema::dropIfExists('shipment_status_histories');  
        Schema::dropIfExists('shipments');
    }
};