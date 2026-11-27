<?php

namespace App\Services;

use App\Models\ParkingSlot;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class ParkingSlotService
{
    public function __construct(
        protected GoogleMapsService $googleMapsService
    ) {}

    /**
     * Get paginated parking slots for society or admin management.
     */
    public function listSlots(User $user, ?string $search = null, int $perPage = 12): LengthAwarePaginator
    {
        $query = ParkingSlot::query()
            ->with('owner:id,name,email,phone')
            ->withCount('bookings');

        if ($user->isSociety()) {
            $query->where('user_id', $user->id);
        }

        if (! empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }

        return $query->latest()->paginate($perPage)->withQueryString();
    }

    /**
     * Browse active parking slots for drivers/users with optional proximity search.
     */
    public function browseSlots(
        ?string $search = null,
        ?string $city = null,
        ?string $vehicleType = null,
        ?float $latitude = null,
        ?float $longitude = null,
        ?float $radius = null,
        int $perPage = 9
    ): LengthAwarePaginator {
        $query = ParkingSlot::query()
            ->where('is_active', true)
            ->whereHas('owner', function ($q) {
                $q->where('is_active', true);
            })
            ->whereHas('owner.society', function ($q) {
                $q->where('status', 'approved');
            })
            ->with('owner:id,name,phone');

        // Proximity radius search via MySQL Haversine formula
        if ($latitude !== null && $longitude !== null) {
            $searchRadius = ($radius !== null && $radius > 0) ? (float) $radius : 10.0;
            $driverLat = (float) $latitude;
            $driverLng = (float) $longitude;

            // Register SQLite trigonometric functions if running on SQLite (testing)
            if (\Illuminate\Support\Facades\DB::connection() instanceof \Illuminate\Database\SQLiteConnection) {
                $pdo = \Illuminate\Support\Facades\DB::connection()->getPdo();
                if (method_exists($pdo, 'sqliteCreateFunction')) {
                    $pdo->sqliteCreateFunction('acos', fn ($v) => acos(max(-1.0, min(1.0, (float) $v))), 1);
                    $pdo->sqliteCreateFunction('cos', 'cos', 1);
                    $pdo->sqliteCreateFunction('sin', 'sin', 1);
                    $pdo->sqliteCreateFunction('radians', 'deg2rad', 1);
                }
            }

            // Bounding box filter (indexes latitude, longitude)
            $latDelta = $searchRadius / 111.045;
            $cosLat = abs(cos(deg2rad($driverLat)));
            $lngDelta = $searchRadius / (111.045 * ($cosLat > 0.0001 ? $cosLat : 1));

            $haversine = "(6371 * acos(
                cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) +
                sin(radians(?)) * sin(radians(latitude))
            ))";

            $query->selectRaw("parking_slots.*, {$haversine} AS distance", [$driverLat, $driverLng, $driverLat])
                ->whereBetween('latitude', [$driverLat - $latDelta, $driverLat + $latDelta])
                ->whereBetween('longitude', [$driverLng - $lngDelta, $driverLng + $lngDelta])
                ->whereRaw("{$haversine} <= ?", [$driverLat, $driverLng, $driverLat, $searchRadius])
                ->orderBy('distance', 'asc');
        } else {
            $query->latest();
        }

        if (! empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%")
                  ->orWhere('location_details', 'like', "%{$search}%");
            });
        }

        if (! empty($city)) {
            $query->where('city', $city);
        }

        if (! empty($vehicleType)) {
            $query->where('vehicle_types', 'like', "%{$vehicleType}%");
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Get all unique cities with active parking slots.
     */
    public function getActiveCities(): Collection
    {
        return ParkingSlot::where('is_active', true)
            ->distinct()
            ->pluck('city')
            ->filter()
            ->values();
    }

    /**
     * Create a new parking slot with automatic geocoding fallback if coordinates are missing.
     */
    public function createSlot(User $user, array $data): ParkingSlot
    {
        $data['user_id'] = $user->id;

        // Auto-geocode address if coordinates are missing and Google API key is configured
        if ((empty($data['latitude']) || empty($data['longitude'])) && ! empty($data['address'])) {
            $fullAddress = $data['address'] . (! empty($data['city']) ? ', ' . $data['city'] : '');
            $coords = $this->googleMapsService->geocodeAddress($fullAddress);
            if ($coords) {
                $data['latitude'] = $coords['lat'];
                $data['longitude'] = $coords['lng'];
            }
        }

        return ParkingSlot::create($data);
    }

    /**
     * Update an existing parking slot.
     */
    public function updateSlot(ParkingSlot $slot, array $data): ParkingSlot
    {
        // Auto-geocode if address updated and coordinates missing
        if ((empty($data['latitude']) || empty($data['longitude'])) && ! empty($data['address'])) {
            $fullAddress = $data['address'] . (! empty($data['city']) ? ', ' . $data['city'] : '');
            $coords = $this->googleMapsService->geocodeAddress($fullAddress);
            if ($coords) {
                $data['latitude'] = $coords['lat'];
                $data['longitude'] = $coords['lng'];
            }
        }

        $slot->update($data);
        return $slot;
    }

    /**
     * Delete a parking slot.
     */
    public function deleteSlot(ParkingSlot $slot): bool
    {
        return (bool) $slot->delete();
    }

    /**
     * Toggle active/inactive status of a slot.
     */
    public function toggleStatus(ParkingSlot $slot): ParkingSlot
    {
        $slot->update(['is_active' => ! $slot->is_active]);
        return $slot;
    }
}
