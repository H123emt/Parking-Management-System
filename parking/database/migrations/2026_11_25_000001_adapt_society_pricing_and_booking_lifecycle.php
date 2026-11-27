<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Rename existing 'owner' role to 'society'
        DB::table('users')->where('role', 'owner')->update(['role' => 'society']);

        // 2. Extend parking_slots with quarterly, yearly, overtime & tax pricing
        Schema::table('parking_slots', function (Blueprint $table) {
            $table->decimal('quarterly_rate', 10, 2)->default(0)->after('monthly_rate');
            $table->decimal('yearly_rate', 10, 2)->default(0)->after('quarterly_rate');
            $table->decimal('overtime_rate', 10, 2)->default(0)->after('yearly_rate');
            $table->decimal('tax_percentage', 5, 2)->default(0)->after('overtime_rate');
        });

        // 3. Expand bookings for full gate lifecycle & itemized pricing
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('booking_type', 20)->default('hourly')->change();
            $table->string('payment_status', 20)->default('pending')->change();
            $table->string('status', 20)->default('confirmed')->change();

            $table->decimal('base_price', 10, 2)->default(0)->after('duration');
            $table->decimal('tax_amount', 10, 2)->default(0)->after('base_price');
            $table->decimal('overtime_charge', 10, 2)->default(0)->after('total_price');
            $table->dateTime('checked_in_at')->nullable()->after('notes');
            $table->dateTime('checked_out_at')->nullable()->after('checked_in_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('users')->where('role', 'society')->update(['role' => 'owner']);

        Schema::table('parking_slots', function (Blueprint $table) {
            $table->dropColumn(['quarterly_rate', 'yearly_rate', 'overtime_rate', 'tax_percentage']);
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn(['base_price', 'tax_amount', 'overtime_charge', 'checked_in_at', 'checked_out_at']);
        });
    }
};
