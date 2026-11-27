<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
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
            'invoice_number' => $this->invoice_number,
            'booking_id' => $this->booking_id,
            'base_amount' => (float) $this->base_amount,
            'tax_amount' => (float) $this->tax_amount,
            'overtime_amount' => (float) $this->overtime_amount,
            'total_amount' => (float) $this->total_amount,
            'payment_gateway' => $this->payment_gateway,
            'transaction_id' => $this->transaction_id,
            'status' => $this->status,
            'issued_at' => $this->issued_at?->toISOString(),
            'booking' => new BookingResource($this->whenLoaded('booking')),
            'user' => new UserResource($this->whenLoaded('user')),
            'parking_slot' => new ParkingSlotResource($this->whenLoaded('parkingSlot')),
        ];
    }
}
