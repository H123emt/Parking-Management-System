<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\InvoiceResource;
use App\Models\Booking;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function __construct(
        protected BookingService $bookingService,
        protected PaymentService $paymentService
    ) {}

    /**
     * Display paginated bookings based on the user's role.
     * - User: see their own reservations
     * - Society: see reservations made on their society parking slots
     * - Admin: see all bookings across the platform
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $bookings = $this->bookingService->listBookings(
            $user,
            $request->status,
            $request->search
        );

        return response()->json([
            'success' => true,
            'data' => BookingResource::collection($bookings),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ]);
    }

    /**
     * Store a newly created booking (supports both instant dummy payment and gateway checkout).
     */
    public function store(StoreBookingRequest $request): JsonResponse
    {
        $booking = $this->bookingService->createBooking($request->user(), $request->validated());

        $response = [
            'success' => true,
            'message' => $booking->payment_status === 'pending'
                ? "Booking {$booking->booking_number} reserved. Complete payment to confirm."
                : "Booking {$booking->booking_number} confirmed successfully.",
            'data' => new BookingResource($booking),
        ];

        if ($booking->payment_status === 'pending') {
            $response['payment_order'] = $this->paymentService->createOrder($booking);
        }

        return response()->json($response, 201);
    }

    /**
     * Display a single booking.
     */
    public function show(Request $request, Booking $booking): JsonResponse
    {
        $user = $request->user();
        $isSlotSociety = $booking->parkingSlot && $booking->parkingSlot->user_id === $user->id;
        $isBookingUser = $booking->user_id === $user->id;

        if (! $user->isAdmin() && ! $isSlotSociety && ! $isBookingUser) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to view this booking.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => new BookingResource($booking->load(['parkingSlot.owner', 'user', 'invoice'])),
        ]);
    }

    /**
     * Initiate a Razorpay payment order for a pending booking.
     */
    public function pay(Request $request, Booking $booking): JsonResponse
    {
        $user = $request->user();
        if (! $user->isAdmin() && $booking->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to pay for this booking.',
            ], 403);
        }

        $order = $this->paymentService->createOrder($booking);

        return response()->json([
            'success' => true,
            'message' => 'Razorpay payment order initialized.',
            'data' => $order,
        ]);
    }

    /**
     * Verify Razorpay payment, confirm booking, and generate invoice.
     */
    public function verifyPayment(Request $request, Booking $booking): JsonResponse
    {
        $user = $request->user();
        if (! $user->isAdmin() && $booking->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to verify payment for this booking.',
            ], 403);
        }

        $validated = $request->validate([
            'transaction_id' => 'nullable|string|max:191',
            'razorpay_order_id' => 'nullable|string|max:191',
            'razorpay_payment_id' => 'nullable|string|max:191',
            'razorpay_signature' => 'nullable|string|max:255',
        ]);

        $confirmedBooking = $this->paymentService->verifyAndCompletePayment($booking, $validated);

        return response()->json([
            'success' => true,
            'message' => "Payment verified. Booking {$confirmedBooking->booking_number} confirmed.",
            'data' => new BookingResource($confirmedBooking),
        ]);
    }

    /**
     * Retrieve the auto-generated invoice for a booking.
     */
    public function invoice(Request $request, Booking $booking): JsonResponse
    {
        $user = $request->user();
        $isSlotSociety = $booking->parkingSlot && $booking->parkingSlot->user_id === $user->id;
        $isBookingUser = $booking->user_id === $user->id;

        if (! $user->isAdmin() && ! $isSlotSociety && ! $isBookingUser) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to view this invoice.',
            ], 403);
        }

        $invoice = $booking->invoice()->with(['booking', 'user', 'parkingSlot'])->first();

        if (! $invoice) {
            return response()->json([
                'success' => false,
                'message' => 'Invoice not yet generated for this booking.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new InvoiceResource($invoice),
        ]);
    }

    /**
     * Gate Check-In: Mark confirmed booking as active.
     */
    public function checkIn(Request $request, Booking $booking): JsonResponse
    {
        $activeBooking = $this->bookingService->checkIn($request->user(), $booking);

        return response()->json([
            'success' => true,
            'message' => "Vehicle checked in for booking {$activeBooking->booking_number}.",
            'data' => new BookingResource($activeBooking),
        ]);
    }

    /**
     * Gate Check-Out: Mark active booking as completed, apply overstay charges, and restore spot.
     */
    public function checkOut(Request $request, Booking $booking): JsonResponse
    {
        $completedBooking = $this->bookingService->checkOut($request->user(), $booking);

        return response()->json([
            'success' => true,
            'message' => "Vehicle checked out. Booking {$completedBooking->booking_number} completed.",
            'data' => new BookingResource($completedBooking),
        ]);
    }

    /**
     * Mark an unused booking as expired and restore spot.
     */
    public function expire(Request $request, Booking $booking): JsonResponse
    {
        $expiredBooking = $this->bookingService->expireBooking($request->user(), $booking);

        return response()->json([
            'success' => true,
            'message' => "Booking {$expiredBooking->booking_number} marked as expired.",
            'data' => new BookingResource($expiredBooking),
        ]);
    }

    /**
     * Cancel an active/pending/confirmed booking and restore slot availability (+1 spot).
     */
    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        $cancelledBooking = $this->bookingService->cancelBooking($request->user(), $booking);

        return response()->json([
            'success' => true,
            'message' => "Booking {$booking->booking_number} has been cancelled.",
            'data' => new BookingResource($cancelledBooking),
        ]);
    }
}
