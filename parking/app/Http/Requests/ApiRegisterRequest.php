<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ApiRegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', Password::defaults()],
            'role' => 'nullable|string|in:user,society',
            'phone' => 'nullable|string|max:30',
            'device_name' => 'nullable|string|max:100',

            // Society Onboarding Fields (Required when role = society)
            'society_name' => 'required_if:role,society|string|max:191',
            'registration_number' => 'nullable|string|max:100',
            'address' => 'required_if:role,society|string|max:255',
            'city' => 'required_if:role,society|string|max:100',
            'state' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:20',
            'total_blocks' => 'nullable|integer|min:1',
            'total_flats' => 'nullable|integer|min:1',
            'document_type' => 'nullable|string|max:100',
            'document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'document_url' => 'nullable|string|max:500',
        ];
    }
}
