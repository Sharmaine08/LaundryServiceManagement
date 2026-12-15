<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Attributes that can be assigned in bulk.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    /**
     * Attributes hidden when the model is converted to an array or JSON.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Automatically cast attributes to their proper data types.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get all laundry orders placed by this user.
     */
    public function laundryOrders(): HasMany
    {
        return $this->hasMany(LaundryOrder::class, 'user_id');
    }

    /**
     * Get all order status updates made by this user.
     */
    public function updatedOrderStatuses(): HasMany
    {
        return $this->hasMany(
            OrderStatusHistory::class,
            'updated_by'
        );
    }
}
