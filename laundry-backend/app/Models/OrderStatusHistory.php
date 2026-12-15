<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


class OrderStatusHistory extends Model
{
    protected $fillable = [
        'laundry_order_id',
        'updated_by',
        'status',
        'remarks',
    ];

    // A status history belongs to one laundry order
    public function laundryOrder(): BelongsTo
    {
        return $this->belongsTo(LaundryOrder::class);
    }

    // A status update can belong to one staff user
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
