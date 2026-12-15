<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LaundryOrder;
use App\Models\LaundryService;
use App\Models\OrderStatusHistory;
use App\Http\Resources\LaundryOrderResource;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LaundryOrderController extends Controller
{
    use ApiResponse;

    // View logged-in customer's orders (newest first)
    public function index(Request $request)
    {
        $orders = LaundryOrder::with(['laundryService', 'statusHistories'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return LaundryOrderResource::collection($orders);
    }

    // Submit a new laundry order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'laundry_service_id' => 'required|exists:laundry_services,id',
            'estimated_weight' => 'nullable|numeric|gt:0',
            'notes' => 'nullable|string',
        ]);

        $service = LaundryService::where('is_active', true)
            ->find($validated['laundry_service_id']);

        if (!$service) {
            return $this->errorResponse(
                'Selected laundry service is unavailable.',
                404
            );
        }

        $order = DB::transaction(function () use ($request, $validated, $service) {

            $order = LaundryOrder::create([
                'order_code' => 'LND-' . now()->format('YmdHis') . '-' . Str::upper(Str::random(4)),
                'user_id' => $request->user()->id,
                'laundry_service_id' => $service->id,
                'estimated_weight' => $validated['estimated_weight'] ?? null,
                'price_per_kg' => $service->price_per_kg,
                'total_price' => null,
                'order_type' => 'mobile',
                'status' => 'Pending Drop-off',
                'notes' => $validated['notes'] ?? null,
            ]);

            OrderStatusHistory::create([
                'laundry_order_id' => $order->id,
                'updated_by' => $request->user()->id,
                'status' => 'Pending Drop-off',
                'remarks' => 'Order submitted by customer.',
            ]);

            return $order;
        });

        $order->load(['laundryService', 'statusHistories']);

        return $this->successResponse(
            new LaundryOrderResource($order),
            'Laundry order submitted successfully.',
            201
        );
    }

    // View a specific order
    public function show(Request $request, $id)
    {
        $order = LaundryOrder::with(['service', 'statusHistories'])
            ->where('user_id', $request->user()->id)
            ->find($id);

        if (!$order) {
            return $this->errorResponse('Laundry order not found.', 404);
        }

        return new LaundryOrderResource($order);
    }

    // Cancel an order
    public function cancel(Request $request, $id)
    {
        $order = LaundryOrder::where('user_id', $request->user()->id)
            ->find($id);

        if (!$order) {
            return $this->errorResponse('Laundry order not found.', 404);
        }

        if ($order->status !== 'Pending Drop-off') {
            return $this->errorResponse(
                'Only pending orders can be cancelled.',
                400
            );
        }

        DB::transaction(function () use ($order, $request) {

            $order->update([
                'status' => 'Cancelled',
            ]);

            OrderStatusHistory::create([
                'laundry_order_id' => $order->id,
                'updated_by' => $request->user()->id,
                'status' => 'Cancelled',
                'remarks' => 'Order cancelled by customer.',
            ]);
        });

        $order->load(['laundryService', 'statusHistories']);

        return $this->successResponse(
            new LaundryOrderResource($order),
            'Laundry order cancelled successfully.'
        );
    }
}
