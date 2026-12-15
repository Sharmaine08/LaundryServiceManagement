<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;

class LaundryService extends Model
{
    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'name',
        'description',
        'price_per_kg',
        'is_active',
    ];

    /**
     * Define the attribute casting.
     */
    protected function casts(): array
    {
        return [
            'price_per_kg' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get all orders associated with this laundry service.
     */
    public function laundryOrders(): HasMany
    {
        return $this->hasMany(LaundryOrder::class, 'laundry_service_id');
    }

    /**
     * Retrieve only active laundry services.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Retrieve only inactive laundry services.
     */
    public function scopeInactive(Builder $query): Builder
    {
        return $query->where('is_active', false);
    }

    /**
     * Check whether the laundry service is available.
     */
    public function isAvailable(): bool
    {
        return $this->is_active;
    }

    /**
     * Activate the laundry service.
     */
    public function activate(): bool
    {
        return $this->update([
            'is_active' => true,
        ]);
    }

    /**
     * Deactivate the laundry service.
     */
    public function deactivate(): bool
    {
        return $this->update([
            'is_active' => false,
        ]);
    }
}
