<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\VehicleResource;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VehicleController extends Controller
{
    /**
     * List all vehicles belonging to the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $vehicles = $request->user()
            ->vehicles()
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => VehicleResource::collection($vehicles),
        ]);
    }

    /**
     * Register a new vehicle for the authenticated user (immediately active, no verification needed).
     * Prevents duplicate vehicle_number registration across the platform.
     */
    public function store(Request $request): JsonResponse
    {
        if ($request->has('vehicle_number')) {
            $request->merge([
                'vehicle_number' => strtoupper(trim((string) $request->vehicle_number)),
            ]);
        }
        if ($request->has('vehicle_type')) {
            $request->merge([
                'vehicle_type' => strtolower(trim((string) $request->vehicle_type)),
            ]);
        }

        $validated = $request->validate([
            'vehicle_number' => 'required|string|max:50|unique:vehicles,vehicle_number',
            'vehicle_type' => 'required|string|in:car,bus,truck,bike',
            'model' => 'nullable|string|max:100',
            'is_ev' => 'nullable|boolean',
        ], [
            'vehicle_number.unique' => 'This vehicle registration number is already registered.',
            'vehicle_type.in' => 'Vehicle type must be one of: car, bus, truck, bike.',
        ]);

        $vehicle = $request->user()->vehicles()->create([
            'vehicle_number' => $validated['vehicle_number'],
            'vehicle_type' => $validated['vehicle_type'],
            'model' => $validated['model'] ?? null,
            'is_ev' => (bool) ($validated['is_ev'] ?? false),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Vehicle added successfully.',
            'data' => new VehicleResource($vehicle),
        ], 201);
    }

    /**
     * Get a single vehicle by ID owned by the authenticated user.
     */
    public function show(Request $request, Vehicle $vehicle): JsonResponse
    {
        if ($vehicle->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to view this vehicle.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => new VehicleResource($vehicle),
        ]);
    }

    /**
     * Update an existing vehicle owned by the authenticated user.
     */
    public function update(Request $request, Vehicle $vehicle): JsonResponse
    {
        if ($vehicle->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to update this vehicle.',
            ], 403);
        }

        if ($request->has('vehicle_number')) {
            $request->merge([
                'vehicle_number' => strtoupper(trim((string) $request->vehicle_number)),
            ]);
        }
        if ($request->has('vehicle_type')) {
            $request->merge([
                'vehicle_type' => strtolower(trim((string) $request->vehicle_type)),
            ]);
        }

        $validated = $request->validate([
            'vehicle_number' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('vehicles', 'vehicle_number')->ignore($vehicle->id),
            ],
            'vehicle_type' => 'sometimes|required|string|in:car,bus,truck,bike',
            'model' => 'nullable|string|max:100',
            'is_ev' => 'nullable|boolean',
        ], [
            'vehicle_number.unique' => 'This vehicle registration number is already registered.',
            'vehicle_type.in' => 'Vehicle type must be one of: car, bus, truck, bike.',
        ]);

        $vehicle->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Vehicle updated successfully.',
            'data' => new VehicleResource($vehicle->fresh()),
        ]);
    }

    /**
     * Delete a vehicle owned by the authenticated user.
     */
    public function destroy(Request $request, Vehicle $vehicle): JsonResponse
    {
        if ($vehicle->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized to delete this vehicle.',
            ], 403);
        }

        $vehicle->delete();

        return response()->json([
            'success' => true,
            'message' => 'Vehicle deleted successfully.',
        ]);
    }
}
