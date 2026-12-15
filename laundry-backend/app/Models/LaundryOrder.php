<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LaundryOrder extends Model
{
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

    protected function casts(): array
    {
        return [
            'estimated_weight' => 'decimal:2',
            'actual_weight' => 'decimal:2',
            'price_per_kg' => 'decimal:2',
            'total_price' => 'decimal:2',
        ];
    }

    // An order belongs to one customer
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // An order belongs to one laundry service
    public function laundryService(): BelongsTo
    {
        return $this->belongsTo(LaundryService::class, 'laundry_service_id');
    }

    // An order can have many status history records
    public function statusHistories(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class);
    }
}
