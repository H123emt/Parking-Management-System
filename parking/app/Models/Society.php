<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Society extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'society_name',
        'registration_number',
        'address',
        'city',
        'state',
        'pincode',
        'total_blocks',
        'total_flats',
        'document_type',
        'document_path',
        'status',
        'admin_note',
        'commission_percentage',
        'reviewed_by',
        'reviewed_at',
        'bank_account_holder',
        'bank_name',
        'account_number',
        'ifsc_code',
        'upi_id',
    ];

    protected $casts = [
        'total_blocks' => 'integer',
        'total_flats' => 'integer',
        'commission_percentage' => 'decimal:2',
        'reviewed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function canEdit(): bool
    {
        return in_array($this->status, ['pending', 'changes_requested']);
    }

    public function hasPaymentDetails(): bool
    {
        $hasBank = ! empty($this->bank_account_holder)
            && ! empty($this->bank_name)
            && ! empty($this->account_number)
            && ! empty($this->ifsc_code);

        return $hasBank || ! empty($this->upi_id);
    }

    public function getDocumentUrlAttribute(): ?string
    {
        if (empty($this->document_path)) {
            return null;
        }

        if (str_starts_with($this->document_path, 'http://') || str_starts_with($this->document_path, 'https://')) {
            return $this->document_path;
        }

        return Storage::disk('public')->url($this->document_path);
    }
}
