<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\ParkingSlot;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParkingSystemTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    /* -------------------------------------------------------------------------- */
    /* 1. Public Endpoints                                                        */
    /* -------------------------------------------------------------------------- */

    public function test_welcome_page_loads_successfully(): void
    {
        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertSee('ParkingApp');
    }

    public function test_driver_or_public_can_browse_available_slots_as_json(): void
    {
        // Test cities list endpoint
        $citiesResponse = $this->getJson('/api/slots/cities');
        $citiesResponse->assertStatus(200);
        $citiesResponse->assertJsonStructure(['success', 'data']);

        $response = $this->getJson('/api/slots/browse');

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'success',
            'data' => [
                '*' => [
                    'id',
                    'name',
                    'hourly_rate',
                    'daily_rate',
                    'monthly_rate',
                    'available_spots',
                ],
            ],
            'meta' => ['current_page', 'total'],
        ]);
    }

    public function test_new_user_can_register_via_api(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Charlie Driver',
            'email' => 'charlie@parking.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'user',
            'phone' => '+1555123456',
            'device_name' => 'Android-Test-Phone',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'success',
            'message',
            'data' => [
                'token',
                'user' => ['id', 'name', 'email', 'role', 'phone'],
            ],
        ]);

        $this->assertDatabaseHas('users', [
            'email' => 'charlie@parking.com',
            'role' => 'user',
        ]);
    }

    public function test_user_can_login_via_api_and_receive_bearer_token(): void
    {
        $response = $this->postJson('/api/login', [
            'email' => 'user@parking.com',
            'password' => 'password123',
            'device_name' => 'Pixel-8-Pro',
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'success',
            'message',
            'data' => [
                'token',
                'user' => ['id', 'name', 'email', 'role'],
            ],
        ]);
    }

    /* -------------------------------------------------------------------------- */
    /* 2. Society Workflows                                                       */
    /* -------------------------------------------------------------------------- */

    public function test_society_can_view_dashboard_metrics_via_api(): void
    {
        $society = User::where('role', 'society')->first();
        $token = $society->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/dashboard');

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'role' => 'society',
        ]);
        $response->assertJsonStructure([
            'data' => [
                'stats' => ['my_slots_count', 'total_spots', 'available_spots', 'total_bookings'],
                'my_slots',
                'recent_bookings',
            ],
        ]);
    }

    public function test_society_can_create_parking_slot_via_api(): void
    {
        $society = User::where('role', 'society')->first();
        $token = $society->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/slots', [
                'name' => 'Airport Express Terminal Parking',
                'description' => 'Fast shuttle connection to Terminal 2',
                'address' => '500 Airport Way',
                'city' => 'New York',
                'location_details' => 'Row G, near entrance',
                'latitude' => 40.641311,
                'longitude' => -73.778139,
                'hourly_rate' => 6.50,
                'daily_rate' => 45.00,
                'monthly_rate' => 400.00,
                'quarterly_rate' => 1100.00,
                'yearly_rate' => 4000.00,
                'overtime_rate' => 12.00,
                'tax_percentage' => 18.00,
                'total_spots' => 25,
                'available_spots' => 25,
                'vehicle_types' => 'Car, SUV',
                'is_active' => true,
            ]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'message' => 'Parking slot created successfully.',
            'data' => [
                'latitude' => 40.641311,
                'longitude' => -73.778139,
                'quarterly_rate' => 1100,
                'yearly_rate' => 4000,
                'overtime_rate' => 12,
                'tax_percentage' => 18,
                'google_maps_url' => 'https://www.google.com/maps/dir/?api=1&destination=40.641311,-73.778139',
            ],
        ]);

        $this->assertDatabaseHas('parking_slots', [
            'name' => 'Airport Express Terminal Parking',
            'user_id' => $society->id,
            'city' => 'New York',
            'latitude' => 40.641311,
            'longitude' => -73.778139,
        ]);
    }

    public function test_driver_can_search_nearby_slots_by_coordinates_with_radius(): void
    {
        // 1. Nearby search within 2km of seeded Grand Central Plaza (40.752726, -73.977229)
        $nearbyResponse = $this->getJson('/api/slots/browse?latitude=40.752000&longitude=-73.977000&radius=2');
        $nearbyResponse->assertStatus(200);
        $this->assertGreaterThanOrEqual(1, count($nearbyResponse->json('data')));

        $firstSlot = $nearbyResponse->json('data.0');
        $this->assertNotNull($firstSlot['distance']);
        $this->assertEquals('km', $firstSlot['distance_unit']);
        $this->assertNotNull($firstSlot['google_maps_url']);

        // 2. Far away search (e.g. Los Angeles coordinates vs NYC slots) returns empty within 5km radius
        $farResponse = $this->getJson('/api/slots/browse?latitude=34.052200&longitude=-118.243700&radius=5');
        $farResponse->assertStatus(200);
        $this->assertCount(0, $farResponse->json('data'));
    }

    public function test_society_can_update_and_toggle_slot(): void
    {
        $society = User::where('role', 'society')->first();
        $token = $society->createToken('test')->plainTextToken;
        $slot = $society->parkingSlots()->first();

        // Update
        $updateResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/slots/{$slot->id}", [
                'name' => 'Updated Garage Name',
                'address' => $slot->address,
                'city' => $slot->city,
                'hourly_rate' => 8.00,
                'daily_rate' => 50.00,
                'monthly_rate' => 500.00,
                'total_spots' => $slot->total_spots,
                'available_spots' => $slot->available_spots,
                'vehicle_types' => 'Car',
            ]);

        $updateResponse->assertStatus(200);
        $this->assertDatabaseHas('parking_slots', [
            'id' => $slot->id,
            'name' => 'Updated Garage Name',
            'hourly_rate' => 8.00,
        ]);

        // Toggle
        $toggleResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson("/api/slots/{$slot->id}/toggle");

        $toggleResponse->assertStatus(200);
        $slot->refresh();
        $this->assertFalse($slot->is_active);
    }

    /* -------------------------------------------------------------------------- */
    /* 3. Driver / User Workflows                                                 */
    /* -------------------------------------------------------------------------- */

    public function test_driver_can_book_slot_via_api_with_dummy_payment(): void
    {
        $user = User::where('role', 'user')->first();
        $token = $user->createToken('driver-test')->plainTextToken;
        $slot = ParkingSlot::where('available_spots', '>', 0)->first();
        $initialSpots = $slot->available_spots;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/bookings', [
                'parking_slot_id' => $slot->id,
                'booking_type' => 'hourly',
                'start_time' => now()->addHour()->toDateTimeString(),
                'duration' => 3,
                'vehicle_number' => 'CAL-456-ABC',
                'vehicle_type' => 'Car',
                'notes' => 'Near elevator please',
            ]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
        ]);
        $response->assertJsonStructure([
            'data' => [
                'id',
                'booking_number',
                'total_price',
                'status',
                'payment_status',
            ],
        ]);

        // Verify sequential ticket number generated
        $bookingId = $response->json('data.id');
        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'vehicle_number' => 'CAL-456-ABC',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'duration' => 3,
        ]);

        // Verify spot decrement
        $slot->refresh();
        $this->assertEquals($initialSpots - 1, $slot->available_spots);
    }

    public function test_driver_can_cancel_booking_and_restore_availability(): void
    {
        $user = User::where('role', 'user')->first();
        $token = $user->createToken('driver-test')->plainTextToken;
        $booking = $user->bookings()->where('status', 'confirmed')->first();
        $slot = $booking->parkingSlot;
        $spotsBefore = $slot->available_spots;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson("/api/bookings/{$booking->id}/cancel");

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'data' => [
                'id' => $booking->id,
                'status' => 'cancelled',
            ],
        ]);

        // Verify status and restored spot
        $booking->refresh();
        $slot->refresh();
        $this->assertEquals('cancelled', $booking->status);
        $this->assertEquals($spotsBefore + 1, $slot->available_spots);
    }

    /* -------------------------------------------------------------------------- */
    /* 4. Admin Workflows                                                         */
    /* -------------------------------------------------------------------------- */

    public function test_admin_can_view_dashboard_and_manage_users(): void
    {
        $admin = User::where('role', 'admin')->first();
        $token = $admin->createToken('admin-test')->plainTextToken;

        // Dashboard
        $dashResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/dashboard');
        $dashResponse->assertStatus(200);
        $dashResponse->assertJson(['role' => 'admin']);

        // Users list
        $usersResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/admin/users');
        $usersResponse->assertStatus(200);
        $usersResponse->assertJsonStructure([
            'success',
            'data' => [
                '*' => ['id', 'name', 'email', 'role'],
            ],
            'meta',
        ]);

        // Verify admin is NOT in the users list (only owners and users)
        $userIds = collect($usersResponse->json('data'))->pluck('id');
        $this->assertFalse($userIds->contains($admin->id));
        $userRoles = collect($usersResponse->json('data'))->pluck('role')->unique();
        $this->assertFalse($userRoles->contains('admin'));

        // Admin cannot update their own role
        $selfRoleResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson("/api/admin/users/{$admin->id}/role", [
                'role' => 'user',
            ]);
        $selfRoleResponse->assertStatus(422);
        $selfRoleResponse->assertJson([
            'success' => false,
            'message' => 'You cannot update your own role.',
        ]);

        // Change role of a user to society
        $targetUser = User::where('role', 'user')->first();
        $roleResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson("/api/admin/users/{$targetUser->id}/role", [
                'role' => 'society',
            ]);
        $roleResponse->assertStatus(200);
        $targetUser->refresh();
        $this->assertEquals('society', $targetUser->role);
    }

    /* -------------------------------------------------------------------------- */
    /* 5. Extended Pricing, Gate Lifecycle & Payment Gateway + Invoices           */
    /* -------------------------------------------------------------------------- */

    public function test_driver_can_book_quarterly_with_tax_and_gateway_payment_and_invoice(): void
    {
        $user = User::where('role', 'user')->first();
        $token = $user->createToken('test')->plainTextToken;
        $slot = ParkingSlot::where('quarterly_rate', '>', 0)->first();

        // 1. Create pending booking with Razorpay gateway flow (returns bypass order when keys are empty)
        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/bookings', [
                'parking_slot_id' => $slot->id,
                'booking_type' => 'quarterly',
                'start_time' => now()->addHour()->toDateTimeString(),
                'duration' => 1,
                'vehicle_number' => 'QTR-100',
                'vehicle_type' => 'Car',
                'payment_mode' => 'gateway',
            ]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'booking_type' => 'quarterly',
                'status' => 'pending',
                'payment_status' => 'pending',
            ],
            'payment_order' => [
                'gateway' => 'razorpay',
                'mode' => 'bypass',
            ],
        ]);
        $response->assertJsonStructure([
            'payment_order' => ['gateway', 'order_id', 'amount', 'currency', 'mode'],
        ]);

        $bookingId = $response->json('data.id');

        // 2. Verify payment (bypasses signature when RAZORPAY_SECRET is empty) and generate invoice
        $verifyResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/bookings/{$bookingId}/verify-payment");

        $verifyResponse->assertStatus(200);
        $verifyResponse->assertJson([
            'success' => true,
            'data' => [
                'status' => 'confirmed',
                'payment_status' => 'paid',
                'payment_method' => 'Razorpay (Bypass)',
            ],
        ]);

        // 3. Fetch auto-generated invoice
        $invoiceResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson("/api/bookings/{$bookingId}/invoice");

        $invoiceResponse->assertStatus(200);
        $invoiceResponse->assertJsonStructure([
            'success',
            'data' => ['invoice_number', 'base_amount', 'tax_amount', 'total_amount', 'payment_gateway'],
        ]);
    }

    public function test_society_can_check_in_and_check_out_booking_with_overstay_charge(): void
    {
        $society = User::where('role', 'society')->first();
        $societyToken = $society->createToken('society-gate')->plainTextToken;
        $user = User::where('role', 'user')->first();
        $slot = $society->parkingSlots()->first();

        // Create a booking that already ended 2 hours ago to trigger overstay charge
        $booking = Booking::create([
            'booking_number' => 'BOOK-GATE-1',
            'user_id' => $user->id,
            'parking_slot_id' => $slot->id,
            'booking_type' => 'hourly',
            'start_time' => now()->subHours(4),
            'end_time' => now()->subHours(2),
            'duration' => 2,
            'base_price' => 10.00,
            'tax_amount' => 1.80,
            'total_price' => 11.80,
            'overtime_charge' => 0,
            'vehicle_number' => 'GATE-555',
            'vehicle_type' => 'Car',
            'payment_status' => 'paid',
            'payment_method' => 'Dummy Payment (One-Click)',
            'status' => 'confirmed',
        ]);

        $spotsBefore = $slot->available_spots;

        // 1. Gate Check-In -> status becomes 'active'
        $checkInResponse = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->postJson("/api/bookings/{$booking->id}/check-in");

        $checkInResponse->assertStatus(200);
        $checkInResponse->assertJson([
            'success' => true,
            'data' => ['status' => 'active'],
        ]);

        // 2. Gate Check-Out -> status becomes 'completed', overstay charge applied, spot restored
        $checkOutResponse = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->postJson("/api/bookings/{$booking->id}/check-out");

        $checkOutResponse->assertStatus(200);
        $checkOutResponse->assertJson([
            'success' => true,
            'data' => ['status' => 'completed'],
        ]);

        $booking->refresh();
        $slot->refresh();
        $this->assertGreaterThan(0, (float) $booking->overtime_charge);
        $this->assertEquals($spotsBefore + 1, $slot->available_spots);
    }

    /* -------------------------------------------------------------------------- */
    /* 6. Society Registration, Admin Approval & Payment Details Gate             */
    /* -------------------------------------------------------------------------- */

    public function test_society_onboarding_approval_edit_and_payment_details_gate(): void
    {
        // 1. Society registers with onboarding details -> starts as 'pending'
        $regResponse = $this->postJson('/api/register', [
            'name' => 'Vikram Manager',
            'email' => 'greenvalley@parking.com',
            'password' => 'password123',
            'role' => 'society',
            'phone' => '+919876543210',
            'society_name' => 'Green Valley Apartments',
            'registration_number' => 'SOC-MH-999',
            'address' => '12 Oakwood Lane',
            'city' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'total_blocks' => 3,
            'total_flats' => 90,
            'document_type' => 'registration_certificate',
            'document_url' => 'https://example.com/greenvalley.pdf',
        ]);

        $regResponse->assertStatus(201);
        $regResponse->assertJson([
            'success' => true,
            'data' => [
                'user' => [
                    'role' => 'society',
                    'society' => [
                        'society_name' => 'Green Valley Apartments',
                        'status' => 'pending',
                        'commission_percentage' => 20,
                        'can_edit' => true,
                        'can_access_dashboard' => false,
                        'has_payment_details' => false,
                    ],
                ],
            ],
        ]);

        $societyToken = $regResponse->json('data.token');
        $societyId = $regResponse->json('data.user.society.id');

        // 2. While pending, society cannot access dashboard or create slots
        $dashBlocked = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->getJson('/api/dashboard');
        $dashBlocked->assertStatus(403);
        $dashBlocked->assertJson(['society_status' => 'pending', 'can_access_dashboard' => false]);

        // 3. Super Admin sees the pending society and requests changes with a note
        $this->app['auth']->forgetGuards();
        $admin = User::where('role', 'admin')->first();
        $adminToken = $admin->createToken('admin')->plainTextToken;

        $listResponse = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->getJson('/api/admin/societies?status=pending');
        $listResponse->assertStatus(200);
        $this->assertTrue(collect($listResponse->json('data'))->pluck('id')->contains($societyId));

        $changeReqResponse = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/societies/{$societyId}/status", [
                'status' => 'changes_requested',
                'admin_note' => 'Please upload a clearer registration certificate with stamp.',
            ]);
        $changeReqResponse->assertStatus(200);
        $changeReqResponse->assertJson([
            'data' => [
                'status' => 'changes_requested',
                'admin_note' => 'Please upload a clearer registration certificate with stamp.',
                'can_edit' => true,
            ],
        ]);

        // 4. Society edits details/document -> status automatically resets to 'pending'
        $this->app['auth']->forgetGuards();
        $editResponse = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->putJson('/api/society/profile', [
                'society_name' => 'Green Valley Co-op Housing Society',
                'document_url' => 'https://example.com/greenvalley-stamped.pdf',
            ]);
        $editResponse->assertStatus(200);
        $editResponse->assertJson([
            'data' => [
                'society_name' => 'Green Valley Co-op Housing Society',
                'status' => 'pending',
            ],
        ]);

        // 5. Super Admin approves the society
        $this->app['auth']->forgetGuards();
        $approveResponse = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/societies/{$societyId}/status", [
                'status' => 'approved',
                'commission_percentage' => 12.5,
            ]);
        $approveResponse->assertStatus(200);
        $approveResponse->assertJson([
            'data' => [
                'status' => 'approved',
                'can_access_dashboard' => true,
                'can_edit' => false,
                'has_payment_details' => false,
            ],
        ]);

        // 6. Approved society can now access dashboard
        $this->app['auth']->forgetGuards();
        $dashOk = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->getJson('/api/dashboard');
        $dashOk->assertStatus(200);

        // 7. Approved society CANNOT add parking slot until payment/bank details are added
        $slotPayload = [
            'name' => 'Green Valley Visitor Bay',
            'address' => '12 Oakwood Lane',
            'city' => 'Pune',
            'hourly_rate' => 4.00,
            'daily_rate' => 25.00,
            'monthly_rate' => 300.00,
            'total_spots' => 10,
            'available_spots' => 10,
            'vehicle_types' => 'Car, Bike',
        ];

        $slotBlocked = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->postJson('/api/slots', $slotPayload);
        $slotBlocked->assertStatus(422);
        $slotBlocked->assertJson([
            'success' => false,
            'requires_payment_details' => true,
        ]);

        // 8. Society adds payment/bank details -> now creating parking slot succeeds!
        $payDetailsResponse = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->putJson('/api/society/payment-details', [
                'bank_account_holder' => 'Green Valley CHS',
                'bank_name' => 'HDFC Bank',
                'account_number' => '50100234567890',
                'ifsc_code' => 'HDFC0001234',
                'upi_id' => 'greenvalley@hdfcbank',
            ]);
        $payDetailsResponse->assertStatus(200);
        $payDetailsResponse->assertJson(['data' => ['has_payment_details' => true]]);

        $slotOk = $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->postJson('/api/slots', $slotPayload);
        $slotOk->assertStatus(201);
        $createdSlotId = $slotOk->json('data.id');

        // 9. When Admin suspends the society, its slots disappear from browse and new bookings are blocked
        $this->app['auth']->forgetGuards();
        $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/societies/{$societyId}/status", [
                'status' => 'suspended',
                'admin_note' => 'Temporary suspension for audit.',
            ])->assertStatus(200);

        $browseAfterSuspend = $this->getJson('/api/slots/browse?search=Green+Valley');
        $browseAfterSuspend->assertStatus(200);
        $this->assertFalse(collect($browseAfterSuspend->json('data'))->pluck('id')->contains($createdSlotId));

        $driver = User::where('role', 'user')->first();
        $driverToken = $driver->createToken('driver-test')->plainTextToken;
        $this->app['auth']->forgetGuards();
        $bookSuspended = $this->withHeader('Authorization', "Bearer {$driverToken}")
            ->postJson('/api/bookings', [
                'parking_slot_id' => $createdSlotId,
                'booking_type' => 'hourly',
                'start_time' => now()->addHour()->toDateTimeString(),
                'duration' => 1,
                'vehicle_number' => 'SUSP-101',
                'vehicle_type' => 'Car',
            ]);
        $bookSuspended->assertStatus(422);

        // 10. When Admin reactivates (re-approves) the society, its slots reappear & become bookable again
        $this->app['auth']->forgetGuards();
        $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/societies/{$societyId}/status", [
                'status' => 'approved',
            ])->assertStatus(200);

        $browseAfterReactivate = $this->getJson('/api/slots/browse?search=Green+Valley');
        $browseAfterReactivate->assertStatus(200);
        $this->assertTrue(collect($browseAfterReactivate->json('data'))->pluck('id')->contains($createdSlotId));
    }

    public function test_admin_can_deactivate_and_reactivate_user_with_token_revocation(): void
    {
        $admin = User::where('role', 'admin')->first();
        $adminToken = $admin->createToken('admin')->plainTextToken;

        $driver = User::where('role', 'user')->first();
        $driverToken = $driver->createToken('driver')->plainTextToken;

        // 1. Deactivate user -> revokes active tokens and blocks login
        $deactivateRes = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/users/{$driver->id}/toggle-status");
        $deactivateRes->assertStatus(200);
        $deactivateRes->assertJson(['data' => ['is_active' => false]]);

        // Existing token is immediately rejected (401)
        $this->app['auth']->forgetGuards();
        $meBlocked = $this->withHeader('Authorization', "Bearer {$driverToken}")
            ->getJson('/api/user');
        $meBlocked->assertStatus(401);

        // Future login is rejected (403)
        $loginBlocked = $this->postJson('/api/login', [
            'email' => $driver->email,
            'password' => 'password123',
        ]);
        $loginBlocked->assertStatus(403);

        // 2. Reactivate user -> login succeeds again
        $this->app['auth']->forgetGuards();
        $reactivateRes = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->patchJson("/api/admin/users/{$driver->id}/toggle-status");
        $reactivateRes->assertStatus(200);
        $reactivateRes->assertJson(['data' => ['is_active' => true]]);

        $loginOk = $this->postJson('/api/login', [
            'email' => $driver->email,
            'password' => 'password123',
        ]);
        $loginOk->assertStatus(200);
    }

    /* -------------------------------------------------------------------------- */
    /* 7. User Vehicle Management & Booking Integration                           */
    /* -------------------------------------------------------------------------- */

    public function test_user_can_manage_vehicles_prevent_duplicates_and_book_with_saved_or_inline_vehicle(): void
    {
        $user = User::where('role', 'user')->first();
        $userToken = $user->createToken('driver')->plainTextToken;

        // 1. User adds multiple vehicles (immediate, no verification, is_ev toggle)
        $carRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/vehicles', [
                'vehicle_number' => 'mh-12-ev-0001',
                'vehicle_type' => 'Car',
                'model' => 'Tata Nexon EV',
                'is_ev' => true,
            ]);
        $carRes->assertStatus(201);
        $carRes->assertJson([
            'data' => [
                'vehicle_number' => 'MH-12-EV-0001',
                'vehicle_type' => 'car',
                'model' => 'Tata Nexon EV',
                'is_ev' => true,
            ],
        ]);
        $carId = $carRes->json('data.id');

        $bikeRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/vehicles', [
                'vehicle_number' => 'MH-12-BK-2026',
                'vehicle_type' => 'bike',
                'model' => 'Royal Enfield',
                'is_ev' => false,
            ]);
        $bikeRes->assertStatus(201);

        // 2. Prevent duplicate vehicle registration
        $dupRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/vehicles', [
                'vehicle_number' => 'MH-12-EV-0001',
                'vehicle_type' => 'car',
            ]);
        $dupRes->assertStatus(422);

        // 3. Invalid vehicle type (only car, bus, truck, bike allowed) is rejected
        $invalidTypeRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/vehicles', [
                'vehicle_number' => 'MH-12-EV-9999',
                'vehicle_type' => 'ev',
            ]);
        $invalidTypeRes->assertStatus(422);

        // 4. List own vehicles and get single vehicle by ID
        $listRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->getJson('/api/vehicles');
        $listRes->assertStatus(200);
        $this->assertCount(2, $listRes->json('data'));

        $showRes = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->getJson("/api/vehicles/{$carId}");
        $showRes->assertStatus(200);
        $showRes->assertJson([
            'success' => true,
            'data' => [
                'id' => $carId,
                'vehicle_number' => 'MH-12-EV-0001',
            ],
        ]);

        // 5. Society and Admin do NOT have access to user vehicle CRUD (403)
        $this->app['auth']->forgetGuards();
        $society = User::where('role', 'society')->first();
        $societyToken = $society->createToken('soc')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$societyToken}")
            ->getJson('/api/vehicles')
            ->assertStatus(403);

        $this->app['auth']->forgetGuards();
        $admin = User::where('role', 'admin')->first();
        $adminToken = $admin->createToken('adm')->plainTextToken;
        $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->getJson('/api/vehicles')
            ->assertStatus(403);

        // 6. User books a slot by selecting saved vehicle_id
        $this->app['auth']->forgetGuards();
        $slot = ParkingSlot::where('available_spots', '>', 0)->first();
        $bookSaved = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/bookings', [
                'parking_slot_id' => $slot->id,
                'booking_type' => 'hourly',
                'start_time' => now()->addHour()->toDateTimeString(),
                'duration' => 1,
                'vehicle_id' => $carId,
            ]);
        $bookSaved->assertStatus(201);
        $bookSaved->assertJson([
            'data' => [
                'vehicle_id' => $carId,
                'vehicle_number' => 'MH-12-EV-0001',
                'vehicle_type' => 'car',
            ],
        ]);

        // 7. User books a slot with a brand new vehicle inline -> auto-added to vehicles list
        $bookInline = $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/bookings', [
                'parking_slot_id' => $slot->id,
                'booking_type' => 'hourly',
                'start_time' => now()->addHours(2)->toDateTimeString(),
                'duration' => 1,
                'vehicle_number' => 'MH-12-TR-7777',
                'vehicle_type' => 'truck',
                'model' => 'Tata Ace',
                'is_ev' => false,
            ]);
        $bookInline->assertStatus(201);
        $this->assertDatabaseHas('vehicles', [
            'user_id' => $user->id,
            'vehicle_number' => 'MH-12-TR-7777',
            'vehicle_type' => 'truck',
        ]);
    }

    public function test_non_admin_cannot_access_admin_endpoints(): void
    {
        $user = User::where('role', 'user')->first();
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/admin/users');

        $response->assertStatus(403);
    }

    /* -------------------------------------------------------------------------- */
    /* 5. User Profile & Password Updates                                         */
    /* -------------------------------------------------------------------------- */

    public function test_user_can_update_profile_and_password(): void
    {
        $user = User::where('role', 'user')->first();
        $token = $user->createToken('test')->plainTextToken;

        // Update profile
        $profileResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson('/api/user/profile', [
                'name' => 'Updated Alice',
                'email' => 'updated.alice@parking.com',
                'phone' => '+1112223333',
            ]);
        $profileResponse->assertStatus(200);
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Alice',
            'email' => 'updated.alice@parking.com',
        ]);

        // Update password
        $passwordResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson('/api/user/password', [
                'current_password' => 'password123',
                'password' => 'newpassword456',
                'password_confirmation' => 'newpassword456',
            ]);
        $passwordResponse->assertStatus(200);
    }
}
