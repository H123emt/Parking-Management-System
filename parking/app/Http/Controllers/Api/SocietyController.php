<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SocietyResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SocietyController extends Controller
{
    /**
     * Get the authenticated society's onboarding details, approval status, admin note, and payment status.
     */
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isSociety() || ! $user->society) {
            return response()->json([
                'success' => false,
                'message' => 'Society profile not found for this account.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new SocietyResource($user->society),
        ]);
    }

    /**
     * Edit society onboarding details and/or re-upload document.
     * Allowed only when status is 'pending' or 'changes_requested'.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $society = $user->society;

        if (! $user->isSociety() || ! $society) {
            return response()->json([
                'success' => false,
                'message' => 'Society profile not found.',
            ], 404);
        }

        if (! $society->canEdit()) {
            return response()->json([
                'success' => false,
                'message' => "Society details cannot be edited while status is '{$society->status}'.",
            ], 403);
        }

        $validated = $request->validate([
            'society_name' => 'sometimes|required|string|max:191',
            'registration_number' => 'nullable|string|max:100',
            'address' => 'sometimes|required|string|max:255',
            'city' => 'sometimes|required|string|max:100',
            'state' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:20',
            'total_blocks' => 'nullable|integer|min:1',
            'total_flats' => 'nullable|integer|min:1',
            'document_type' => 'nullable|string|max:100',
            'document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'document_url' => 'nullable|string|max:500',
        ]);

        if ($request->hasFile('document')) {
            $validated['document_path'] = $request->file('document')->store('society_documents', 'public');
        } elseif ($request->filled('document_url')) {
            $validated['document_path'] = $request->document_url;
        }

        unset($validated['document'], $validated['document_url']);

        // If admin had requested changes, move back to 'pending' for re-review
        if ($society->status === 'changes_requested') {
            $validated['status'] = 'pending';
        }

        $society->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Society details updated and submitted for admin review.',
            'data' => new SocietyResource($society->fresh()),
        ]);
    }

    /**
     * Save or update bank / UPI payout details required before adding parking spaces.
     */
    public function updatePaymentDetails(Request $request): JsonResponse
    {
        $user = $request->user();
        $society = $user->society;

        if (! $user->isSociety() || ! $society) {
            return response()->json([
                'success' => false,
                'message' => 'Society profile not found.',
            ], 404);
        }

        $validated = $request->validate([
            'bank_account_holder' => 'nullable|string|max:191',
            'bank_name' => 'nullable|string|max:191',
            'account_number' => 'nullable|string|max:50',
            'ifsc_code' => 'nullable|string|max:30',
            'upi_id' => 'nullable|string|max:100',
        ]);

        $hasBank = ! empty($validated['bank_account_holder'])
            && ! empty($validated['bank_name'])
            && ! empty($validated['account_number'])
            && ! empty($validated['ifsc_code']);
        $hasUpi = ! empty($validated['upi_id']);

        if (! $hasBank && ! $hasUpi) {
            return response()->json([
                'success' => false,
                'message' => 'Please provide either complete bank account details (holder, bank name, account number, IFSC) or a UPI ID.',
            ], 422);
        }

        $society->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Payment details saved successfully. You can now add parking spaces.',
            'data' => new SocietyResource($society->fresh()),
        ]);
    }
}
