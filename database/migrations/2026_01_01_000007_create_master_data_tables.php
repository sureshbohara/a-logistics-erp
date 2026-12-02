<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_terms', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('term_name');
            $table->string('term_code', 50);
            $table->integer('due_days');
            $table->decimal('discount_percentage', 5, 2)->default(0);
            $table->integer('discount_days')->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'term_code']);
        });

        Schema::create('tax_rates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('tax_name');
            $table->string('tax_code', 50);
            $table->enum('tax_type', ['vat', 'pan', 'excise', 'tds', 'service_tax', 'other']);
            $table->decimal('rate', 8, 4);
            $table->enum('calculation_method', ['percentage', 'fixed'])->default('percentage');
            $table->boolean('is_compound')->default(false);
            $table->foreignUuid('parent_tax_id')->nullable()->constrained('tax_rates')->nullOnDelete();
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'tax_code']);
            $table->index(['tenant_id', 'tax_type', 'is_active']);
        });

        Schema::create('locations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('country_id')->constrained('countries')->restrictOnDelete();
            $table->string('location_code', 20)->unique();
            $table->string('location_name');
            $table->enum('location_type', ['seaport', 'airport', 'dry_port', 'icd', 'border_point', 'city', 'warehouse']);
            $table->string('city')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['country_id', 'location_type']);
        });

        Schema::create('hs_codes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('country_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->string('hs_code', 20);
            $table->text('description');
            $table->string('unit', 30)->nullable();
            $table->decimal('customs_duty_rate', 8, 4)->default(0);
            $table->decimal('excise_rate', 8, 4)->default(0);
            $table->decimal('vat_rate', 8, 4)->default(13);
            $table->decimal('other_rate', 8, 4)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['country_id', 'hs_code']);
            $table->index('hs_code');
        });

        Schema::create('charge_codes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('department_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->string('charge_code', 50);
            $table->string('charge_name');
            $table->enum('charge_type', ['revenue', 'cost', 'both'])->default('both');
            $table->string('service_type', 100)->nullable();
            $table->string('unit', 30)->default('job');
            $table->decimal('default_price', 15, 2)->default(0);
            $table->foreignUuid('currency_id')->nullable()->constrained('currencies')->nullOnDelete();
            $table->foreignUuid('tax_id')->nullable()->constrained('tax_rates')->nullOnDelete();
            $table->uuid('revenue_account_id')->nullable();
            $table->uuid('cost_account_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
            $table->uuid('created_by')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->unique(['tenant_id', 'charge_code']);
            $table->index(['tenant_id', 'charge_type', 'is_active']);
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('group', 100)->default('general');
            $table->string('key', 150);
            $table->text('value')->nullable();
            $table->string('type', 30)->default('string');
            $table->boolean('is_public')->default(false);
            $table->timestamps();
            $table->unique(['tenant_id', 'group', 'key']);
        });

        Schema::create('number_sequences', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('sequence_type', 50);
            $table->string('prefix', 20)->nullable();
            $table->string('suffix', 20)->nullable();
            $table->unsignedBigInteger('next_number')->default(1);
            $table->unsignedInteger('padding')->default(6);
            $table->enum('reset_period', ['never', 'daily', 'monthly', 'yearly'])->default('never');
            $table->date('last_reset_date')->nullable();
            $table->timestamps();
            $table->unique(['tenant_id', 'sequence_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('number_sequences');
        Schema::dropIfExists('settings');
        Schema::dropIfExists('charge_codes');
        Schema::dropIfExists('hs_codes');
        Schema::dropIfExists('locations');
        Schema::dropIfExists('tax_rates');
        Schema::dropIfExists('payment_terms');
    }
};