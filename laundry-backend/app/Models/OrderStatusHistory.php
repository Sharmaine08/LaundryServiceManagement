<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderStatusHistory extends Model
{
    /**
     * Attributes that can be assigned in bulk.
     */
    protected $fillable = [
        'laundry_order_id',
        'updated_by',
        'status',
        'remarks',
    ];

    /**
     * Get the laundry order associated with this status history.
     */
    public function laundryOrder(): BelongsTo
    {
        return $this->belongsTo(
            LaundryOrder::class,
            'laundry_order_id'
        );
    }

    /**
     * Get the user who updated the order status.
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'updated_by'
        );
    }
}
