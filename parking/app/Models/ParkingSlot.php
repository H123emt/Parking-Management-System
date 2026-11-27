<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ParkingSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'address',
        'city',
        'location_details',
        'latitude',
        'longitude',
        'hourly_rate',
        'daily_rate',
        'monthly_rate',
        'quarterly_rate',
        'yearly_rate',
        'overtime_rate',
        'tax_percentage',
        'total_spots',
        'available_spots',
        'vehicle_types',
        'is_active',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'hourly_rate' => 'decimal:2',
        'daily_rate' => 'decimal:2',
        'monthly_rate' => 'decimal:2',
        'quarterly_rate' => 'decimal:2',
        'yearly_rate' => 'decimal:2',
        'overtime_rate' => 'decimal:2',
        'tax_percentage' => 'decimal:2',
        'total_spots' => 'integer',
        'available_spots' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * Get Google Maps navigation link.
     */
    public function getGoogleMapsUrlAttribute(): ?string
    {
        if ($this->latitude && $this->longitude) {
            return "https://www.google.com/maps/dir/?api=1&destination={$this->latitude},{$this->longitude}";
        }
        return null;
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'parking_slot_id');
    }
}

