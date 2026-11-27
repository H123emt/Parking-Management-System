<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\ParkingSlot;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(
        protected PaymentService $paymentService
    ) {
    }

    /**
     * Get paginated bookings filtered by user role, status, or search query.
     */
    public function listBookings(User $user, ?string $status = null, ?string $search = null, int $perPage = 10): LengthAwarePaginator
    {
        $query = Booking::query()->with([
            'user',
            'parkingSlot.owner',
            'vehicle',
            'invoice',
        ]);

        if ($user->isSociety()) {
            $mySlotIds = $user->parkingSlots()->pluck('id');
            $query->whereIn('parking_slot_id', $mySlotIds);
        } elseif ($user->isUser()) {
            $query->where('user_id', $user->id);
        }
        // Admin sees all

        if (!empty($status)) {
            $query->where('status', $status);
        }

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('booking_number', 'like', "%{$search}%")
                    ->orWhere('vehicle_number', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%");
                    })
                    ->orWhereHas('parkingSlot', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")->orWhere('city', 'like', "%{$search}%");
                    });
            });
        }

        return $query->latest()->paginate($perPage)->withQueryString();
    }

    /**
     * Create a new booking with extended pricing (hourly/daily/monthly/quarterly/yearly),
     * tax calculation, spot decrement, and payment/invoice handling.
     *
     * @throws ValidationException
     */
    public function createBooking(User $user, array $data): Booking
    {
        return DB::transaction(function () use ($user, $data) {
            $slot = ParkingSlot::with('owner.society')->lockForUpdate()->findOrFail($data['parking_slot_id']);

            if (!$slot->is_active || $slot->available_spots < 1) {
                throw ValidationException::withMessages([
                    'parking_slot_id' => 'Sorry, this parking space has no available spots right now.',
                ]);
            }

            if (!$slot->owner || !$slot->owner->is_active || !$slot->owner->society || !$slot->owner->society->isApproved()) {
                throw ValidationException::withMessages([
                    'parking_slot_id' => 'Sorry, this parking space is currently unavailable because its society is not active.',
                ]);
            }

            // Resolve vehicle: either select saved vehicle_id or add/reuse inline
            $vehicleId = null;
            if (!empty($data['vehicle_id'])) {
                $vehicle = Vehicle::findOrFail($data['vehicle_id']);
                if ($vehicle->user_id !== $user->id) {
                    throw ValidationException::withMessages([
                        'vehicle_id' => 'You can only select one of your own registered vehicles.',
                    ]);
                }
                $vehicleId = $vehicle->id;
                $vehicleNumber = $vehicle->vehicle_number;
                $vehicleType = $vehicle->vehicle_type;
            } else {
                $vehicleNumber = strtoupper(trim($data['vehicle_number']));
                $vehicleType = strtolower(trim($data['vehicle_type']));
                $saveVehicle = $data['save_vehicle'] ?? true;

                $existingVehicle = Vehicle::where('vehicle_number', $vehicleNumber)->first();
                if ($existingVehicle) {
                    if ($existingVehicle->user_id !== $user->id) {
                        throw ValidationException::withMessages([
                            'vehicle_number' => 'This vehicle registration number is already registered to another user.',
                        ]);
                    }
                    $vehicleId = $existingVehicle->id;
                } elseif ($saveVehicle && $user->isUser()) {
                    $newVehicle = $user->vehicles()->create([
                        'vehicle_number' => $vehicleNumber,
                        'vehicle_type' => $vehicleType,
                        'model' => $data['model'] ?? null,
                        'is_ev' => (bool) ($data['is_ev'] ?? false),
                    ]);
                    $vehicleId = $newVehicle->id;
                }
            }

            $duration = (int) $data['duration'];
            $startTime = Carbon::parse($data['start_time']);

            // Calculate end time and base price by duration type
            switch ($data['booking_type']) {
                case 'hourly':
                    $endTime = (clone $startTime)->addHours($duration);
                    $basePrice = $duration * (float) $slot->hourly_rate;
                    break;
                case 'daily':
                    $endTime = (clone $startTime)->addDays($duration);
                    $basePrice = $duration * (float) $slot->daily_rate;
                    break;
                case 'monthly':
                    $endTime = (clone $startTime)->addMonths($duration);
                    $basePrice = $duration * (float) $slot->monthly_rate;
                    break;
                case 'quarterly':
                    $endTime = (clone $startTime)->addMonths($duration * 3);
                    $basePrice = $duration * (float) $slot->quarterly_rate;
                    break;
                case 'yearly':
                    $endTime = (clone $startTime)->addYears($duration);
                    $basePrice = $duration * (float) $slot->yearly_rate;
                    break;
                default:
                    $endTime = (clone $startTime)->addHours($duration);
                    $basePrice = $duration * (float) $slot->hourly_rate;
                    break;
            }

            // Apply configurable tax percentage
            $taxAmount = round($basePrice * (((float) $slot->tax_percentage) / 100), 2);
            $totalPrice = round($basePrice + $taxAmount, 2);

            // Generate sequential booking number (BOOK-001)
            $nextId = (Booking::max('id') ?? 0) + 1;
            $bookingNumber = 'BOOK-' . str_pad($nextId, 3, '0', STR_PAD_LEFT);
            while (Booking::where('booking_number', $bookingNumber)->exists()) {
                $nextId++;
                $bookingNumber = 'BOOK-' . str_pad($nextId, 3, '0', STR_PAD_LEFT);
            }

            $paymentMode = $data['payment_mode'] ?? 'bypass';
            $isGatewayFlow = $paymentMode === 'gateway';

            $booking = Booking::create([
                'booking_number' => $bookingNumber,
                'user_id' => $user->id,
                'parking_slot_id' => $slot->id,
                'vehicle_id' => $vehicleId,
                'booking_type' => $data['booking_type'],
                'start_time' => $startTime,
                'end_time' => $endTime,
                'duration' => $duration,
                'base_price' => $basePrice,
                'tax_amount' => $taxAmount,
                'total_price' => $totalPrice,
                'overtime_charge' => 0,
                'vehicle_number' => $vehicleNumber,
                'vehicle_type' => $vehicleType,
                'payment_status' => $isGatewayFlow ? 'pending' : 'paid',
                'payment_method' => $isGatewayFlow
                    ? 'Razorpay (Pending)'
                    : ($this->paymentService->isConfigured() ? 'Razorpay Online' : 'Razorpay (Bypass)'),
                'status' => $isGatewayFlow ? 'pending' : 'confirmed',
                'notes' => $data['notes'] ?? null,
            ]);

            // Decrement available spots to reserve space
            $slot->decrement('available_spots');

            // Generate instant invoice when bypass payment completes immediately
            if (!$isGatewayFlow) {
                $this->paymentService->generateInvoice($booking, 'razorpay');
            }

            return $booking->fresh(['parkingSlot.owner', 'user', 'vehicle', 'invoice']);
        });
    }

    /**
     * Gate Check-In: Transition confirmed booking to 'active'.
     *
     * @throws ValidationException
     */
    public function checkIn(User $user, Booking $booking): Booking
    {
        $this->authorizeGateOrManagement($user, $booking);

        if ($booking->status !== 'confirmed' || $booking->payment_status !== 'paid') {
            throw ValidationException::withMessages([
                'booking' => 'Only paid and confirmed bookings can be checked in.',
            ]);
        }

        $booking->update([
            'status' => 'active',
            'checked_in_at' => now(),
        ]);

        return $booking->fresh(['parkingSlot.owner', 'user', 'invoice']);
    }

    /**
     * Gate Check-Out: Transition active booking to 'completed', calculate overstay charges,
     * update invoice, and release parking spot (+1).
     *
     * @throws ValidationException
     */
    public function checkOut(User $user, Booking $booking): Booking
    {
        $this->authorizeGateOrManagement($user, $booking);

        if ($booking->status !== 'active') {
            throw ValidationException::withMessages([
                'booking' => 'Only active (checked-in) bookings can be checked out.',
            ]);
        }

        return DB::transaction(function () use ($booking) {
            $now = now();
            $slot = $booking->parkingSlot;
            $overtimeCharge = 0.0;

            if ($now->greaterThan($booking->end_time) && (float) $slot->overtime_rate > 0) {
                $overstayMinutes = $booking->end_time->diffInMinutes($now);
                $overstayHours = (int) ceil($overstayMinutes / 60);
                $overtimeCharge = round($overstayHours * (float) $slot->overtime_rate, 2);
            }

            $newTotal = round((float) $booking->total_price + $overtimeCharge, 2);

            $booking->update([
                'status' => 'completed',
                'checked_out_at' => $now,
                'overtime_charge' => $overtimeCharge,
                'total_price' => $newTotal,
            ]);

            if ($booking->invoice) {
                $booking->invoice->update([
                    'overtime_amount' => $overtimeCharge,
                    'total_amount' => $newTotal,
                ]);
            }

            if ($slot->available_spots < $slot->total_spots) {
                $slot->increment('available_spots');
            }

            return $booking->fresh(['parkingSlot.owner', 'user', 'invoice']);
        });
    }

    /**
     * Mark an unused booking as expired and restore slot availability if applicable.
     *
     * @throws ValidationException
     */
    public function expireBooking(User $user, Booking $booking): Booking
    {
        $this->authorizeGateOrManagement($user, $booking);

        if (!in_array($booking->status, ['pending', 'confirmed'])) {
            throw ValidationException::withMessages([
                'booking' => 'Only pending or confirmed bookings can be marked as expired.',
            ]);
        }

        return DB::transaction(function () use ($booking) {
            $booking->update(['status' => 'expired']);

            $slot = $booking->parkingSlot;
            if ($slot->available_spots < $slot->total_spots) {
                $slot->increment('available_spots');
            }

            return $booking->fresh(['parkingSlot.owner', 'user', 'invoice']);
        });
    }

    /**
     * Cancel an existing booking and restore slot availability.
     *
     * @throws ValidationException
     */
    public function cancelBooking(User $user, Booking $booking): Booking
    {
        $isSlotSociety = $booking->parkingSlot->user_id === $user->id;
        $isBookingUser = $booking->user_id === $user->id;

        if (!$user->isAdmin() && !$isSlotSociety && !$isBookingUser) {
            abort(403, 'Unauthorized.');
        }

        if (!in_array($booking->status, ['pending', 'confirmed'])) {
            throw ValidationException::withMessages([
                'booking' => "Cannot cancel a booking with status '{$booking->status}'.",
            ]);
        }

        DB::transaction(function () use ($booking) {
            $booking->update([
                'status' => 'cancelled',
                'payment_status' => 'cancelled',
            ]);

            if ($booking->invoice) {
                $booking->invoice->update(['status' => 'refunded']);
            }

            // Restore slot availability if not exceeding total spots
            $slot = $booking->parkingSlot;
            if ($slot->available_spots < $slot->total_spots) {
                $slot->increment('available_spots');
            }
        });

        return $booking->fresh(['parkingSlot.owner', 'user', 'invoice']);
    }

    /**
     * Ensure user is Admin or the Society Manager owning the booking's slot.
     */
    protected function authorizeGateOrManagement(User $user, Booking $booking): void
    {
        $isSlotSociety = $booking->parkingSlot && $booking->parkingSlot->user_id === $user->id;

        if (!$user->isAdmin() && !$isSlotSociety) {
            abort(403, 'Unauthorized. Gate actions restricted to society manager or admin.');
        }
    }
}
