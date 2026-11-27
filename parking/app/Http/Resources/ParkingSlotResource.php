<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ParkingSlotResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'address' => $this->address,
            'city' => $this->city,
            'location_details' => $this->location_details,
            'latitude' => $this->latitude ? (float) $this->latitude : null,
            'longitude' => $this->longitude ? (float) $this->longitude : null,
            'distance' => isset($this->distance) ? (float) round($this->distance, 2) : null,
            'distance_unit' => isset($this->distance) ? 'km' : null,
            'google_maps_url' => $this->google_maps_url,
            'hourly_rate' => (float) $this->hourly_rate,
            'daily_rate' => (float) $this->daily_rate,
            'monthly_rate' => (float) $this->monthly_rate,
            'quarterly_rate' => (float) ($this->quarterly_rate ?? 0),
            'yearly_rate' => (float) ($this->yearly_rate ?? 0),
            'overtime_rate' => (float) ($this->overtime_rate ?? 0),
            'tax_percentage' => (float) ($this->tax_percentage ?? 0),
            'total_spots' => (int) $this->total_spots,
            'available_spots' => (int) $this->available_spots,
            'vehicle_types' => $this->vehicle_types,
            'is_active' => (bool) $this->is_active,
            'bookings_count' => $this->whenCounted('bookings'),
            'owner' => new UserResource($this->whenLoaded('owner')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
