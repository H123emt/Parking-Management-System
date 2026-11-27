<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApiLoginRequest;
use App\Http\Requests\ApiRegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Society;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Authenticate user and issue an API Bearer token for Android / Postman.
     *
     * @throws ValidationException
     */
    public function login(ApiLoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our records.'],
            ]);
        }

        if (! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Your account has been deactivated by the administrator.',
            ], 403);
        }

        if ($user->isSociety()) {
            $user->load('society');
        }

        $deviceName = $request->device_name ?? 'mobile-device';
        $token = $user->createToken($deviceName)->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Authenticated successfully.',
            'data' => [
                'token' => $token,
                'user' => new UserResource($user),
            ],
        ]);
    }

    /**
     * Register a new user (or society with onboarding details) and issue an API Bearer token.
     */
    public function register(ApiRegisterRequest $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request) {
            $role = $request->role ?? 'user';

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $role,
                'phone' => $request->phone,
            ]);

            if ($role === 'society') {
                $documentPath = $request->document_url;
                if ($request->hasFile('document')) {
                    $documentPath = $request->file('document')->store('society_documents', 'public');
                }

                Society::create([
                    'user_id' => $user->id,
                    'society_name' => $request->society_name,
                    'registration_number' => $request->registration_number,
                    'address' => $request->address,
                    'city' => $request->city,
                    'state' => $request->state,
                    'pincode' => $request->pincode,
                    'total_blocks' => $request->total_blocks ?? 1,
                    'total_flats' => $request->total_flats ?? 1,
                    'document_type' => $request->document_type,
                    'document_path' => $documentPath,
                    'status' => 'pending',
                    'commission_percentage' => 20.00,
                ]);

                $user->load('society');
            }

            return $user;
        });

        $deviceName = $request->device_name ?? 'mobile-device';
        $token = $user->createToken($deviceName)->plainTextToken;

        $message = $user->isSociety()
            ? 'Society registration submitted successfully. Awaiting Super Admin approval.'
            : 'Account created successfully.';

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => [
                'token' => $token,
                'user' => new UserResource($user),
            ],
        ], 201);
    }

    /**
     * Log out and revoke current Bearer token.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully. Token revoked.',
        ]);
    }

    /**
     * Get the authenticated user profile (includes society approval status for society accounts).
     */
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->isSociety()) {
            $user->load('society');
        }

        return response()->json([
            'success' => true,
            'data' => new UserResource($user),
        ]);
    }
}
