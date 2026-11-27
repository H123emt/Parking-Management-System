<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\ParkingSlot;
use App\Models\Society;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Static Admin
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'phone' => '1234567890',
                'email_verified_at' => now(),
            ]
        );

        // 2. Static Society Account
        $owner = User::firstOrCreate(
            ['email' => 'owner@parking.com'],
            [
                'name' => 'John (Society Admin)',
                'password' => Hash::make('password123'),
                'role' => 'society',
                'phone' => '+1 555-0199',
                'email_verified_at' => now(),
            ]
        );

        // Another Society Account
        $owner2 = User::firstOrCreate(
            ['email' => 'sarah.owner@parking.com'],
            [
                'name' => 'Sarah (Society Manager)',
                'password' => Hash::make('password123'),
                'role' => 'society',
                'phone' => '+1 555-0188',
                'email_verified_at' => now(),
            ]
        );

        // Seed Approved Society Profiles with Payout Details for Seeded Societies
        Society::firstOrCreate(
            ['user_id' => $owner->id],
            [
                'society_name' => 'Grand Central Residency',
                'registration_number' => 'SOC-NY-2026-001',
                'address' => '100 Central Avenue, Downtown',
                'city' => 'New York',
                'state' => 'NY',
                'pincode' => '10001',
                'total_blocks' => 4,
                'total_flats' => 120,
                'document_type' => 'registration_certificate',
                'document_path' => 'https://example.com/docs/grand-central-cert.pdf',
                'status' => 'approved',
                'commission_percentage' => 10.00,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'bank_account_holder' => 'Grand Central Residency Association',
                'bank_name' => 'Chase Bank',
                'account_number' => '987654321001',
                'ifsc_code' => 'CHAS0001234',
                'upi_id' => 'grandcentral@upi',
            ]
        );

        Society::firstOrCreate(
            ['user_id' => $owner2->id],
            [
                'society_name' => 'Westside Heights Society',
                'registration_number' => 'SOC-NJ-2026-002',
                'address' => '780 Westside Avenue',
                'city' => 'Jersey City',
                'state' => 'NJ',
                'pincode' => '07306',
                'total_blocks' => 2,
                'total_flats' => 80,
                'document_type' => 'registration_certificate',
                'document_path' => 'https://example.com/docs/westside-cert.pdf',
                'status' => 'approved',
                'commission_percentage' => 10.00,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'upi_id' => 'westside@upi',
            ]
        );

        // 3. Static User
        $user = User::firstOrCreate(
            ['email' => 'user@parking.com'],
            [
                'name' => 'Alice Driver',
                'password' => Hash::make('password123'),
                'role' => 'user',
                'phone' => '+1 555-0155',
                'email_verified_at' => now(),
            ]
        );

        // 4. Sample Parking Slots for Owner 1
        $slot1 = ParkingSlot::firstOrCreate(
            ['name' => 'Grand Central Plaza Covered Parking'],
            [
                'user_id' => $owner->id,
                'description' => 'Secure, 24/7 CCTV monitored underground parking with EV charging stations and easy highway access.',
                'address' => '100 Central Avenue, Downtown',
                'city' => 'New York',
                'location_details' => 'Level B2, near North Elevator entrance',
                'latitude' => 40.752726,
                'longitude' => -73.977229,
                'hourly_rate' => 5.00,
                'daily_rate' => 35.00,
                'monthly_rate' => 350.00,
                'quarterly_rate' => 950.00,
                'yearly_rate' => 3500.00,
                'overtime_rate' => 10.00,
                'tax_percentage' => 18.00,
                'total_spots' => 20,
                'available_spots' => 18,
                'vehicle_types' => 'Car, SUV, Bike',
                'is_active' => true,
            ]
        );

        $slot2 = ParkingSlot::firstOrCreate(
            ['name' => 'Metro Express Open Lot'],
            [
                'user_id' => $owner->id,
                'description' => 'Spacious outdoor parking right next to the Metro line, ideal for daily commuters.',
                'address' => '45 Transit Boulevard',
                'city' => 'New York',
                'location_details' => 'Directly across from Gate 3 of Metro Station',
                'latitude' => 40.758896,
                'longitude' => -73.985130,
                'hourly_rate' => 3.50,
                'daily_rate' => 20.00,
                'monthly_rate' => 220.00,
                'total_spots' => 30,
                'available_spots' => 28,
                'vehicle_types' => 'Car, Bike',
                'is_active' => true,
            ]
        );

        // Sample Parking Slot for Owner 2
        $slot3 = ParkingSlot::firstOrCreate(
            ['name' => 'Westside Mall Multi-Storey Garage'],
            [
                'user_id' => $owner2->id,
                'description' => 'Multi-level parking garage inside the Westside shopping district with automated barrier entry.',
                'address' => '780 Westside Avenue',
                'city' => 'Jersey City',
                'location_details' => '3rd Floor, Section D',
                'latitude' => 40.728157,
                'longitude' => -74.077642,
                'hourly_rate' => 4.00,
                'daily_rate' => 25.00,
                'monthly_rate' => 280.00,
                'total_spots' => 15,
                'available_spots' => 15,
                'vehicle_types' => 'Car, SUV',
                'is_active' => true,
            ]
        );

        // 5. Sample Bookings for User
        Booking::firstOrCreate(
            ['booking_number' => 'BOOK-001'],
            [
                'user_id' => $user->id,
                'parking_slot_id' => $slot1->id,
                'booking_type' => 'hourly',
                'start_time' => now()->addHours(1),
                'end_time' => now()->addHours(4),
                'duration' => 3,
                'total_price' => 15.00, // 3 hrs * $5
                'vehicle_number' => 'ABC-1234',
                'vehicle_type' => 'Car',
                'payment_status' => 'paid',
                'payment_method' => 'Dummy Payment (One-Click)',
                'status' => 'confirmed',
                'notes' => 'White Toyota Camry. Will arrive by 2 PM.',
            ]
        );

        Booking::firstOrCreate(
            ['booking_number' => 'BOOK-002'],
            [
                'user_id' => $user->id,
                'parking_slot_id' => $slot2->id,
                'booking_type' => 'daily',
                'start_time' => now()->subDays(1),
                'end_time' => now()->addDays(1),
                'duration' => 2,
                'total_price' => 40.00, // 2 days * $20
                'vehicle_number' => 'XYZ-9876',
                'vehicle_type' => 'Car',
                'payment_status' => 'paid',
                'payment_method' => 'Dummy Payment (One-Click)',
                'status' => 'confirmed',
                'notes' => 'Blue Honda Civic. Commuter parking.',
            ]
        );
    }
}
