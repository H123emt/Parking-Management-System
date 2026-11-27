<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\ParkingSlotResource;
use App\Models\Booking;
use App\Models\ParkingSlot;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get role-aware dashboard statistics and metrics.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return $this->adminDashboard();
        }

        if ($user->isSociety()) {
            return $this->societyDashboard($user);
        }

        return $this->userDashboard($user);
    }

    private function adminDashboard(): JsonResponse
    {
        $stats = [
            'total_users' => User::where('role', 'user')->count(),
            'total_societies' => User::where('role', 'society')->count(),
            'total_slots' => ParkingSlot::count(),
            'total_bookings' => Booking::count(),
            'total_revenue' => (float) Booking::where('payment_status', 'paid')->sum('total_price'),
        ];

        $recent_bookings = Booking::with(['user', 'parkingSlot'])
            ->latest()
            ->take(6)
            ->get();

        $recent_slots = ParkingSlot::with('owner')
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'role' => 'admin',
            'data' => [
                'stats' => $stats,
                'recent_bookings' => BookingResource::collection($recent_bookings),
                'recent_slots' => ParkingSlotResource::collection($recent_slots),
            ],
        ]);
    }

    private function societyDashboard(User $user): JsonResponse
    {
        $society = $user->society;
        if (! $society || ! $society->isApproved()) {
            return response()->json([
                'success' => false,
                'role' => 'society',
                'message' => $society
                    ? "Your society account is currently '{$society->status}'. Dashboard features activate after Super Admin approval."
                    : 'Society onboarding details are missing.',
                'society_status' => $society?->status ?? 'pending',
                'admin_note' => $society?->admin_note,
                'can_edit' => $society?->canEdit() ?? false,
                'can_access_dashboard' => false,
            ], 403);
        }

        $mySlotIds = $user->parkingSlots()->pluck('id');

        $stats = [
            'my_slots_count' => $user->parkingSlots()->count(),
            'total_spots' => (int) $user->parkingSlots()->sum('total_spots'),
            'available_spots' => (int) $user->parkingSlots()->sum('available_spots'),
            'total_bookings' => Booking::whereIn('parking_slot_id', $mySlotIds)->count(),
            'total_earnings' => (float) Booking::whereIn('parking_slot_id', $mySlotIds)
                ->where('payment_status', 'paid')
                ->sum('total_price'),
        ];

        $my_slots = $user->parkingSlots()
            ->withCount('bookings')
            ->latest()
            ->take(6)
            ->get();

        $recent_bookings = Booking::with(['user', 'parkingSlot'])
            ->whereIn('parking_slot_id', $mySlotIds)
            ->latest()
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'role' => 'society',
            'data' => [
                'stats' => $stats,
                'my_slots' => ParkingSlotResource::collection($my_slots),
                'recent_bookings' => BookingResource::collection($recent_bookings),
            ],
        ]);
    }

    private function userDashboard(User $user): JsonResponse
    {
        $myBookings = $user->bookings()
            ->with(['parkingSlot', 'user'])
            ->latest()
            ->get();

        $stats = [
            'active_bookings' => $myBookings->where('status', 'confirmed')->count(),
            'total_bookings' => $myBookings->count(),
            'total_spent' => (float) $myBookings->where('payment_status', 'paid')->sum('total_price'),
            'available_slots_count' => ParkingSlot::where('is_active', true)->where('available_spots', '>', 0)->count(),
        ];

        $available_slots = ParkingSlot::where('is_active', true)
            ->where('available_spots', '>', 0)
            ->with('owner')
            ->latest()
            ->take(4)
            ->get();

        return response()->json([
            'success' => true,
            'role' => 'user',
            'data' => [
                'stats' => $stats,
                'my_bookings' => BookingResource::collection($myBookings->take(5)),
                'available_slots' => ParkingSlotResource::collection($available_slots),
            ],
        ]);
    }
}
