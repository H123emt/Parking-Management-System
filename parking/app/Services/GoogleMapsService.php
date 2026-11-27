<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GoogleMapsService
{
    protected ?string $apiKey;

    public function __construct()
    {
        $this->apiKey = config('services.google_maps.key');
    }

    /**
     * Determine if Google Maps API key is configured.
     */
    public function isConfigured(): bool
    {
        return ! empty($this->apiKey);
    }

    /**
     * Geocode a human-readable address to coordinates (lat, lng).
     *
     * @return array{lat: float, lng: float}|null
     */
    public function geocodeAddress(string $address): ?array
    {
        if (! $this->isConfigured()) {
            return null;
        }

        try {
            $response = Http::timeout(5)->get('https://maps.googleapis.com/maps/api/geocode/json', [
                'address' => $address,
                'key' => $this->apiKey,
            ]);

            if ($response->successful()) {
                $data = $response->json();

                if (($data['status'] ?? '') === 'OK' && ! empty($data['results'][0]['geometry']['location'])) {
                    $location = $data['results'][0]['geometry']['location'];
                    return [
                        'lat' => (float) $location['lat'],
                        'lng' => (float) $location['lng'],
                    ];
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Google Maps Geocoding failed: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Generate Google Maps turn-by-turn navigation deep-link.
     */
    public function generateNavigationUrl(?float $latitude, ?float $longitude): ?string
    {
        if ($latitude === null || $longitude === null) {
            return null;
        }

        return "https://www.google.com/maps/dir/?api=1&destination={$latitude},{$longitude}";
    }
}
