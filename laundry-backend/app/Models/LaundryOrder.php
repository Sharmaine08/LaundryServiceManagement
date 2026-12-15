<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LaundryOrder extends Model
{
    /**
     * Attributes that can be assigned in bulk.
     */
    protected $fillable = [
        'order_code',
        'user_id',
        'laundry_service_id',
        'estimated_weight',
        'actual_weight',
        'price_per_kg',
        'total_price',
        'order_type',
        'status',
        'notes',
    ];

    /**
     * Automatically cast attributes to their proper data types.
     */
    protected function casts(): array
    {
        return [
            'estimated_weight' => 'decimal:2',
            'actual_weight' => 'decimal:2',
            'price_per_kg' => 'decimal:2',
            'total_price' => 'decimal:2',
        ];
    }

    /**
     * Get the customer who placed this order.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the laundry service associated with this order.
     */
    public function laundryService(): BelongsTo
    {
        return $this->belongsTo(
            LaundryService::class,
            'laundry_service_id'
        );
    }

    /**
     * Get the status history records for this order.
     */
    public function statusHistories(): HasMany
    {
        return $this->hasMany(
            OrderStatusHistory::class,
            'laundry_order_id'
        );
    }

    /**
     * Retrieve orders with a specific status.
     */
    public function scopeWithStatus(
        Builder $query,
        string $status
    ): Builder {
        return $query->where('status', $status);
    }

    /**
     * Retrieve orders belonging to a specific customer.
     */
    public function scopeForCustomer(
        Builder $query,
        int $userId
    ): Builder {
        return $query->where('user_id', $userId);
    }
}
