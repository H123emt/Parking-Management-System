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
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_number')->unique();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('parking_slot_id')->constrained('parking_slots')->onDelete('cascade');
            $table->enum('booking_type', ['hourly', 'daily', 'monthly'])->default('hourly');
            $table->dateTime('start_time');
            $table->dateTime('end_time');
            $table->integer('duration')->default(1); // count of hours/days/months
            $table->decimal('total_price', 10, 2)->default(0);
            $table->string('vehicle_number');
            $table->string('vehicle_type')->default('Car');
            $table->enum('payment_status', ['paid', 'pending', 'cancelled'])->default('paid');
            $table->string('payment_method')->default('Dummy Payment (One-Click)');
            $table->enum('status', ['confirmed', 'completed', 'cancelled'])->default('confirmed');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};

