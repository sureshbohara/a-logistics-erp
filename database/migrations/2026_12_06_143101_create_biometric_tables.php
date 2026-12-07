<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Biometric Devices Registry
        Schema::create('biometric_devices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('device_name', 100);
            $table->string('serial_number', 100)->unique();
            $table->string('ip_address', 45);
            $table->integer('port')->default(80);
            $table->string('device_type', 20)->default('zkteco');
            $table->string('comm_key', 50)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_sync_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // Raw Biometric Logs
        Schema::create('biometric_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('biometric_device_id')->constrained('biometric_devices')->cascadeOnDelete();
            $table->string('device_user_id', 50);
            $table->foreignUuid('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->timestamp('punch_time');
            $table->tinyInteger('punch_type')->default(0);
            $table->string('verification_type', 20)->nullable();
            $table->integer('work_code')->nullable();
            $table->boolean('is_synced')->default(false);
            $table->timestamps();
            
            $table->index(['tenant_id', 'punch_time']);
            $table->index(['employee_id', 'punch_time']);
            $table->unique(
                ['biometric_device_id', 'device_user_id', 'punch_time'], 
                'biometric_unique_punch'
            );
        });

        // Employee Biometric Registration
        Schema::create('employee_biometric_registrations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignUuid('biometric_device_id')->constrained('biometric_devices')->cascadeOnDelete();
            $table->string('device_user_id', 50);
            $table->string('biometric_type', 20)->default('fingerprint');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            
            $table->unique(['employee_id', 'biometric_device_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_biometric_registrations');
        Schema::dropIfExists('biometric_logs');
        Schema::dropIfExists('biometric_devices');
    }
};