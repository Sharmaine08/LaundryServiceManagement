<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LaundryOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_code' => $this->order_code,
            'order_type' => $this->order_type,
            'status' => $this->status,

            'estimated_weight' => $this->estimated_weight,
            'actual_weight' => $this->actual_weight,
            'price_per_kg' => $this->price_per_kg,
            'total_price' => $this->total_price,

            'notes' => $this->notes,

            'service' => new LaundryServiceResource(
                $this->whenLoaded('laundryService')
            ),

            'status_histories' => $this->whenLoaded(
                'statusHistories',
                fn () => $this->statusHistories->map(fn ($history) => [
                    'id' => $history->id,
                    'status' => $history->status,
                    'remarks' => $history->remarks,
                    'updated_by' => $history->updated_by,
                    'created_at' => $history->created_at,
                ])
            ),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
