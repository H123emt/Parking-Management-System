<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        // Society managers cannot book parking spaces
        return $user && ! $user->isSociety();
    }

    /**
     * Normalize vehicle inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('vehicle_number') && $this->vehicle_number !== null) {
            $this->merge([
                'vehicle_number' => strtoupper(trim((string) $this->vehicle_number)),
            ]);
        }

        if ($this->has('vehicle_type') && $this->vehicle_type !== null) {
            $this->merge([
                'vehicle_type' => strtolower(trim((string) $this->vehicle_type)),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'parking_slot_id' => 'required|exists:parking_slots,id',
            'booking_type' => 'required|in:hourly,daily,monthly,quarterly,yearly',
            'start_time' => 'required|date',
            'duration' => 'required|integer|min:1',
            'vehicle_id' => 'nullable|integer|exists:vehicles,id',
            'vehicle_number' => 'required_without:vehicle_id|nullable|string|max:50',
            'vehicle_type' => 'required_without:vehicle_id|nullable|string|in:car,bus,truck,bike',
            'model' => 'nullable|string|max:100',
            'is_ev' => 'nullable|boolean',
            'save_vehicle' => 'nullable|boolean',
            'notes' => 'nullable|string|max:500',
            'payment_mode' => 'nullable|in:bypass,gateway',
            'payment_gateway' => 'nullable|in:razorpay',
        ];
    }

    /**
     * Custom messages for validation errors.
     */
    public function messages(): array
    {
        return [
            'parking_slot_id.required' => 'Please select a parking space.',
            'parking_slot_id.exists' => 'The selected parking space does not exist.',
            'vehicle_number.required_without' => 'Please select a saved vehicle or enter a vehicle license plate number.',
            'vehicle_type.in' => 'Vehicle type must be one of: car, bus, truck, bike.',
        ];
    }
}
