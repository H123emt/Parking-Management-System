<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ParkingSlotController;
use App\Http\Controllers\Api\Settings\PasswordController;
use App\Http\Controllers\Api\Settings\ProfileController;
use App\Http\Controllers\Api\SocietyController;
use App\Http\Controllers\Api\VehicleController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API Routes (Android / Postman / Outside Frontends)
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/slots/cities', [ParkingSlotController::class, 'cities']);
Route::get('/slots/browse', [ParkingSlotController::class, 'browse']);

/*
|--------------------------------------------------------------------------
| Protected API Routes (Requires Authorization: Bearer <token>)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Authenticated Profile & Logout
    Route::get('/user', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // User Settings (Profile & Password update)
    Route::put('/user/profile', [ProfileController::class, 'update']);
    Route::put('/user/password', [PasswordController::class, 'update']);
    Route::delete('/user/account', [ProfileController::class, 'destroy']);

    // Role-Aware Dashboard Metrics (Admin, Society, User)
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Parking Slots Management (Society & Admin)
    Route::get('/slots', [ParkingSlotController::class, 'index']);
    Route::post('/slots', [ParkingSlotController::class, 'store']);
    Route::get('/slots/{slot}', [ParkingSlotController::class, 'show']);
    Route::put('/slots/{slot}', [ParkingSlotController::class, 'update']);
    Route::delete('/slots/{slot}', [ParkingSlotController::class, 'destroy']);
    Route::patch('/slots/{slot}/toggle', [ParkingSlotController::class, 'toggleStatus']);

    // Bookings, Gate Lifecycle & Payments/Invoices (User, Society, Admin)
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{booking}', [BookingController::class, 'show']);
    Route::patch('/bookings/{booking}/cancel', [BookingController::class, 'cancel']);
    Route::post('/bookings/{booking}/check-in', [BookingController::class, 'checkIn']);
    Route::post('/bookings/{booking}/check-out', [BookingController::class, 'checkOut']);
    Route::patch('/bookings/{booking}/expire', [BookingController::class, 'expire']);
    Route::post('/bookings/{booking}/pay', [BookingController::class, 'pay']);
    Route::post('/bookings/{booking}/verify-payment', [BookingController::class, 'verifyPayment']);
    Route::get('/bookings/{booking}/invoice', [BookingController::class, 'invoice']);

    // User Vehicles CRUD (Strictly accessible by 'user' role only)
    Route::middleware('role:user')->prefix('vehicles')->group(function () {
        Route::get('/', [VehicleController::class, 'index']);
        Route::post('/', [VehicleController::class, 'store']);
        Route::get('/{vehicle}', [VehicleController::class, 'show']);
        Route::put('/{vehicle}', [VehicleController::class, 'update']);
        Route::delete('/{vehicle}', [VehicleController::class, 'destroy']);
    });

    // Society Onboarding Status, Document Edit & Payout Payment Details
    Route::prefix('society')->group(function () {
        Route::get('/profile', [SocietyController::class, 'profile']);
        Route::post('/profile', [SocietyController::class, 'updateProfile']);
        Route::put('/profile', [SocietyController::class, 'updateProfile']);
        Route::put('/payment-details', [SocietyController::class, 'updatePaymentDetails']);
    });

    // Admin Only Management (role:admin)
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}/role', [AdminController::class, 'updateRole']);
        Route::patch('/users/{user}/toggle-status', [AdminController::class, 'toggleUserStatus']);
        Route::delete('/users/{user}', [AdminController::class, 'deleteUser']);

        // Society Onboarding Review & Approval
        Route::get('/societies', [AdminController::class, 'societies']);
        Route::get('/societies/{society}', [AdminController::class, 'showSociety']);
        Route::patch('/societies/{society}/status', [AdminController::class, 'updateSocietyStatus']);
    });
});
