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
        Schema::create('societies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->string('society_name');
            $table->string('registration_number')->nullable();
            $table->string('address');
            $table->string('city');
            $table->string('state')->nullable();
            $table->string('pincode', 20)->nullable();
            $table->integer('total_blocks')->default(1);
            $table->integer('total_flats')->default(1);
            $table->string('document_type')->nullable();
            $table->string('document_path')->nullable();

            // Approval & Status Tracking: pending, approved, rejected, changes_requested, suspended
            $table->string('status', 30)->default('pending');
            $table->text('admin_note')->nullable();
            $table->decimal('commission_percentage', 5, 2)->default(10.00);
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();

            // Payout / Bank Details (required before adding parking spaces)
            $table->string('bank_account_holder')->nullable();
            $table->string('bank_name')->nullable();
            $table->string('account_number')->nullable();
            $table->string('ifsc_code', 30)->nullable();
            $table->string('upi_id')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('societies');
    }
};
