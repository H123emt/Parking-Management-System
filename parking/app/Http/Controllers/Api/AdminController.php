<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SocietyResource;
use App\Http\Resources\UserResource;
use App\Models\Society;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /**
     * Display a listing of users with search and role filters.
     */
    public function users(Request $request): JsonResponse
    {
        $query = User::query()
            ->whereIn('role', ['society', 'user'])
            ->where('id', '!=', $request->user()->id)
            ->withCount(['parkingSlots', 'bookings'])
            ->latest();

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $users = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => UserResource::collection($users),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    /**
     * Update user role.
     */
    public function updateRole(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => 'required|in:admin,society,user',
        ]);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot update your own role.',
            ], 422);
        }

        $user->update(['role' => $validated['role']]);

        return response()->json([
            'success' => true,
            'message' => "Updated role for {$user->name} to {$validated['role']}.",
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Delete user.
     */
    public function deleteUser(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot delete your own admin account.',
            ], 422);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }

    /**
     * Activate or deactivate a user account.
     * When deactivated, immediately revokes all active Sanctum Bearer tokens.
     */
    public function toggleUserStatus(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot deactivate your own admin account.',
            ], 422);
        }

        $newStatus = ! $user->is_active;
        $user->update(['is_active' => $newStatus]);

        if (! $newStatus) {
            $user->tokens()->delete();
        }

        $label = $newStatus ? 'activated' : 'deactivated';

        return response()->json([
            'success' => true,
            'message' => "User account {$label} successfully.",
            'data' => new UserResource($user->fresh()),
        ]);
    }

    /**
     * List all society registration requests with optional status & search filters.
     */
    public function societies(Request $request): JsonResponse
    {
        $query = Society::query()
            ->with('user')
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('society_name', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%")
                  ->orWhere('registration_number', 'like', "%{$search}%");
            });
        }

        $societies = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => SocietyResource::collection($societies),
            'meta' => [
                'current_page' => $societies->currentPage(),
                'last_page' => $societies->lastPage(),
                'per_page' => $societies->perPage(),
                'total' => $societies->total(),
            ],
        ]);
    }

    /**
     * View full details and documents of a specific society.
     */
    public function showSociety(Society $society): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => new SocietyResource($society->load('user')),
        ]);
    }

    /**
     * Super Admin reviews and updates society approval status:
     * pending, approved, rejected, changes_requested, suspended.
     */
    public function updateSocietyStatus(Request $request, Society $society): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,approved,rejected,changes_requested,suspended',
            'admin_note' => 'required_if:status,rejected,changes_requested,suspended|nullable|string|max:1000',
            'commission_percentage' => 'nullable|numeric|min:0|max:100',
        ]);

        $updateData = [
            'status' => $validated['status'],
            'admin_note' => $validated['admin_note'] ?? ($validated['status'] === 'approved' ? null : $society->admin_note),
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ];

        if (isset($validated['commission_percentage'])) {
            $updateData['commission_percentage'] = $validated['commission_percentage'];
        }

        $society->update($updateData);

        return response()->json([
            'success' => true,
            'message' => "Society status updated to '{$society->status}'.",
            'data' => new SocietyResource($society->fresh('user')),
        ]);
    }
}
