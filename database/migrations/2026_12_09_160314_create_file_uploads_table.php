<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('file_uploads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->nullable()->constrained('tenants')->cascadeOnDelete();
            $table->string('uploadable_type', 150)->nullable();
            $table->uuid('uploadable_id')->nullable();

            $table->string('file_name');
            $table->string('original_name');
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);

            $table->string('disk', 50)->default('public');
            $table->string('path', 500);
            $table->string('file_key', 500)->nullable();
            $table->string('file_hash', 64)->nullable();

            $table->json('metadata')->nullable();
            $table->foreignUuid('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('uploaded_at')->nullable();

            $table->timestamps();

            $table->index(['uploadable_type', 'uploadable_id']);
            $table->index(['tenant_id', 'created_at']);
            $table->index('file_hash');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('file_uploads');
    }
};