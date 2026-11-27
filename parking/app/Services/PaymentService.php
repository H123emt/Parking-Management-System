<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Invoice;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    /**
     * Check whether live Razorpay API credentials are configured.
     */
    public function isConfigured(): bool
    {
        return ! empty(config('services.payment.razorpay.key'))
            && ! empty(config('services.payment.razorpay.secret'));
    }

    /**
     * Create a Razorpay payment order.
     * When RAZORPAY_KEY and RAZORPAY_SECRET are empty, bypasses external API and returns a mock order.
     */
    public function createOrder(Booking $booking): array
    {
        $amountInPaise = (int) round((float) $booking->total_price * 100);
        $key = config('services.payment.razorpay.key');
        $secret = config('services.payment.razorpay.secret');

        if (! empty($key) && ! empty($secret)) {
            try {
                $response = Http::withBasicAuth($key, $secret)
                    ->post('https://api.razorpay.com/v1/orders', [
                        'amount' => $amountInPaise,
                        'currency' => 'INR',
                        'receipt' => $booking->booking_number,
                    ]);

                if ($response->successful()) {
                    $order = $response->json();
                    return [
                        'gateway' => 'razorpay',
                        'order_id' => $order['id'],
                        'amount' => $amountInPaise,
                        'currency' => $order['currency'] ?? 'INR',
                        'key' => $key,
                        'mode' => 'live',
                    ];
                }
            } catch (\Throwable $e) {
                Log::warning('Razorpay order error: ' . $e->getMessage());
            }
        }

        // Bypass mode when API key/secret are empty
        return [
            'gateway' => 'razorpay',
            'order_id' => 'order_bypass_' . Str::random(12),
            'amount' => $amountInPaise,
            'currency' => 'INR',
            'key' => $key ?: '',
            'mode' => 'bypass',
        ];
    }

    /**
     * Verify Razorpay payment payload, confirm booking, and auto-generate an invoice.
     * When RAZORPAY_SECRET is empty, bypasses signature verification and marks payment paid on click.
     *
     * @throws ValidationException
     */
    public function verifyAndCompletePayment(Booking $booking, array $payload = []): Booking
    {
        if ($booking->payment_status === 'paid') {
            throw ValidationException::withMessages([
                'payment' => 'This booking has already been paid.',
            ]);
        }

        $secret = config('services.payment.razorpay.secret');
        $transactionId = $payload['razorpay_payment_id']
            ?? $payload['transaction_id']
            ?? ('pay_bypass_' . strtoupper(Str::random(10)));

        // Strictly verify Razorpay HMAC signature when live secret is configured
        if (! empty($secret)) {
            $orderId = $payload['razorpay_order_id'] ?? '';
            $paymentId = $payload['razorpay_payment_id'] ?? '';
            $signature = $payload['razorpay_signature'] ?? '';

            $expectedSignature = hash_hmac('sha256', "{$orderId}|{$paymentId}", $secret);

            if (! hash_equals($expectedSignature, $signature)) {
                throw ValidationException::withMessages([
                    'payment' => 'Invalid Razorpay payment signature.',
                ]);
            }
        }

        return DB::transaction(function () use ($booking, $secret, $transactionId) {
            $booking->update([
                'payment_status' => 'paid',
                'payment_method' => ! empty($secret) ? 'Razorpay Online' : 'Razorpay (Bypass)',
                'status' => 'confirmed',
            ]);

            $this->generateInvoice($booking, 'razorpay', $transactionId);

            return $booking->fresh(['parkingSlot.owner', 'user', 'invoice']);
        });
    }

    /**
     * Generate or update a sequential invoice (INV-001) for a paid booking.
     */
    public function generateInvoice(Booking $booking, string $gateway = 'razorpay', ?string $transactionId = null): Invoice
    {
        $existing = Invoice::where('booking_id', $booking->id)->first();
        if ($existing) {
            $existing->update([
                'overtime_amount' => $booking->overtime_charge ?? 0,
                'total_amount' => $booking->total_price,
                'status' => $booking->payment_status === 'cancelled' ? 'refunded' : 'paid',
            ]);
            return $existing;
        }

        $nextId = (Invoice::max('id') ?? 0) + 1;
        $invoiceNumber = 'INV-' . str_pad($nextId, 3, '0', STR_PAD_LEFT);
        while (Invoice::where('invoice_number', $invoiceNumber)->exists()) {
            $nextId++;
            $invoiceNumber = 'INV-' . str_pad($nextId, 3, '0', STR_PAD_LEFT);
        }

        return Invoice::create([
            'invoice_number' => $invoiceNumber,
            'booking_id' => $booking->id,
            'user_id' => $booking->user_id,
            'parking_slot_id' => $booking->parking_slot_id,
            'base_amount' => $booking->base_price > 0 ? $booking->base_price : $booking->total_price,
            'tax_amount' => $booking->tax_amount ?? 0,
            'overtime_amount' => $booking->overtime_charge ?? 0,
            'total_amount' => $booking->total_price,
            'payment_gateway' => $gateway,
            'transaction_id' => $transactionId ?: ('TXN-' . strtoupper(Str::random(10))),
            'status' => 'paid',
            'issued_at' => now(),
        ]);
    }
}
