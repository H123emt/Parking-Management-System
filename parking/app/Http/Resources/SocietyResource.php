<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SocietyResource extends JsonResource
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
            'user_id' => $this->user_id,
            'society_name' => $this->society_name,
            'registration_number' => $this->registration_number,
            'address' => $this->address,
            'city' => $this->city,
            'state' => $this->state,
            'pincode' => $this->pincode,
            'total_blocks' => (int) $this->total_blocks,
            'total_flats' => (int) $this->total_flats,
            'document_type' => $this->document_type,
            'document_url' => $this->document_url,
            'status' => $this->status,
            'admin_note' => $this->admin_note,
            'commission_percentage' => (float) $this->commission_percentage,
            'can_edit' => $this->canEdit(),
            'can_access_dashboard' => $this->isApproved(),
            'has_payment_details' => $this->hasPaymentDetails(),
            'payment_details' => [
                'bank_account_holder' => $this->bank_account_holder,
                'bank_name' => $this->bank_name,
                'account_number' => $this->account_number,
                'ifsc_code' => $this->ifsc_code,
                'upi_id' => $this->upi_id,
            ],
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'user' => new UserResource($this->whenLoaded('user')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
