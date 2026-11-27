<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreParkingSlotRequest;
use App\Http\Requests\UpdateParkingSlotRequest;
use App\Http\Resources\ParkingSlotResource;
use App\Models\ParkingSlot;
use App\Models\User;
use App\Services\ParkingSlotService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParkingSlotController extends Controller
{
    public function __construct(
        protected ParkingSlotService $slotService
    ) {}

    /**
     * Public: Get list of distinct active cities for search filter dropdowns.
     */
    public function cities(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->slotService->getActiveCities(),
        ]);
    }

    /**
     * Public / Driver: Browse available parking spaces with search and filters.
     */
    public function browse(Request $request): JsonResponse
    {
        $slots = $this->slotService->browseSlots(
            search: $request->search,
            city: $request->city,
            vehicleType: $request->vehicle_type,
            latitude: $request->filled('latitude') ? (float) $request->latitude : null,
            longitude: $request->filled('longitude') ? (float) $request->longitude : null,
            radius: $request->filled('radius') ? (float) $request->radius : null
        );

        return response()->json([
            'success' => true,
            'data' => ParkingSlotResource::collection($slots),
            'meta' => [
                'current_page' => $slots->currentPage(),
                'last_page' => $slots->lastPage(),
                'per_page' => $slots->perPage(),
                'total' => $slots->total(),
            ],
        ]);
    }

    /**
     * Owner / Admin: List parking slots belonging to the authenticated owner (or all if admin).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($denied = $this->checkSocietyAccess($user)) {
            return $denied;
        }

        $slots = $this->slotService->listSlots($user, $request->search);

        return response()->json([
            'success' => true,
            'data' => ParkingSlotResource::collection($slots),
            'meta' => [
                'current_page' => $slots->currentPage(),
                'last_page' => $slots->lastPage(),
                'per_page' => $slots->perPage(),
                'total' => $slots->total(),
            ],
        ]);
    }

    /**
     * Society / Admin: Store a newly created parking slot.
     * Requires approved society status AND saved bank/UPI payment details.
     */
    public function store(StoreParkingSlotRequest $request): JsonResponse
    {
        if ($denied = $this->checkSocietyAccess($request->user(), requirePaymentDetails: true)) {
            return $denied;
        }

        $slot = $this->slotService->createSlot($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Parking slot created successfully.',
            'data' => new ParkingSlotResource($slot),
        ], 201);
    }

    /**
     * Display a single parking slot.
     */
    public function show(Request $request, ParkingSlot $slot): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => new ParkingSlotResource($slot->load('owner')),
        ]);
    }

    /**
     * Society / Admin: Update an existing parking slot.
     */
    public function update(UpdateParkingSlotRequest $request, ParkingSlot $slot): JsonResponse
    {
        if ($denied = $this->checkSocietyAccess($request->user())) {
            return $denied;
        }

        $updatedSlot = $this->slotService->updateSlot($slot, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Parking slot updated successfully.',
            'data' => new ParkingSlotResource($updatedSlot),
        ]);
    }

    /**
     * Society / Admin: Delete a parking slot.
     */
    public function destroy(Request $request, ParkingSlot $slot): JsonResponse
    {
        $user = $request->user();
        if ($denied = $this->checkSocietyAccess($user)) {
            return $denied;
        }

        if (! $user->isAdmin() && $slot->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to delete this parking slot.',
            ], 403);
        }

        $this->slotService->deleteSlot($slot);

        return response()->json([
            'success' => true,
            'message' => 'Parking slot deleted successfully.',
        ]);
    }

    /**
     * Society / Admin: Toggle parking slot active availability.
     */
    public function toggleStatus(Request $request, ParkingSlot $slot): JsonResponse
    {
        $user = $request->user();
        if ($denied = $this->checkSocietyAccess($user)) {
            return $denied;
        }

        if (! $user->isAdmin() && $slot->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        $toggledSlot = $this->slotService->toggleStatus($slot);

        return response()->json([
            'success' => true,
            'message' => 'Status updated.',
            'data' => new ParkingSlotResource($toggledSlot),
        ]);
    }

    /**
     * Ensure society account is approved (and optionally has payment/bank details saved).
     */
    protected function checkSocietyAccess(User $user, bool $requirePaymentDetails = false): ?JsonResponse
    {
        if (! $user->isSociety()) {
            return null;
        }

        $society = $user->society;

        if (! $society || ! $society->isApproved()) {
            return response()->json([
                'success' => false,
                'message' => $society
                    ? "Your society account is currently '{$society->status}'. Features activate after Super Admin approval."
                    : 'Society onboarding details are missing.',
                'society_status' => $society?->status ?? 'pending',
                'admin_note' => $society?->admin_note,
                'can_edit' => $society?->canEdit() ?? false,
            ], 403);
        }

        if ($requirePaymentDetails && ! $society->hasPaymentDetails()) {
            return response()->json([
                'success' => false,
                'requires_payment_details' => true,
                'message' => 'Please add your payment/bank details before adding a parking space.',
            ], 422);
        }

        return null;
    }
}
