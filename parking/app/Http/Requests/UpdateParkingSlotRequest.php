<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateParkingSlotRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        $slot = $this->route('slot');

        if (! $user || ! $slot) {
            return false;
        }

        return $user->isAdmin() || $slot->user_id === $user->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:191',
            'description' => 'nullable|string',
            'address' => 'required|string|max:191',
            'city' => 'required|string|max:100',
            'location_details' => 'nullable|string|max:191',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'hourly_rate' => 'required|numeric|min:0',
            'daily_rate' => 'required|numeric|min:0',
            'monthly_rate' => 'required|numeric|min:0',
            'quarterly_rate' => 'nullable|numeric|min:0',
            'yearly_rate' => 'nullable|numeric|min:0',
            'overtime_rate' => 'nullable|numeric|min:0',
            'tax_percentage' => 'nullable|numeric|min:0|max:100',
            'total_spots' => 'required|integer|min:1',
            'available_spots' => 'required|integer|min:0|lte:total_spots',
            'vehicle_types' => 'required|string|max:100',
            'is_active' => 'boolean',
        ];
    }
}
