<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaundryOrderResource;
use App\Models\LaundryOrder;
use App\Models\LaundryService;
use App\Models\OrderStatusHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LaundryOrderController extends Controller
{
    // Display only the logged-in customer's orders
    public function index(Request $request)
    {
        $orders = LaundryOrder::with([
            'laundryService',
            'statusHistories'
        ])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Your laundry orders were retrieved successfully.',
            'data' => LaundryOrderResource::collection($orders)
        ]);
    }

    // Create a new laundry order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'laundry_service_id' => [
                'required',
                'exists:laundry_services,id'
            ],
            'estimated_weight' => [
                'required',
                'numeric',
                'gt:0'
            ],
            'notes' => [
                'nullable',
                'string',
                'max:1000'
            ],
        ]);

        // Make sure the selected service is active
        $service = LaundryService::active()
            ->find($validated['laundry_service_id']);

        if (!$service) {
            return response()->json([
                'message' => 'The selected laundry service is unavailable.'
            ], 422);
        }

        $order = DB::transaction(function () use (
            $request,
            $validated,
            $service
        ) {
            // Generate a unique order code
            do {
                $orderCode = 'LS-' . Str::upper(Str::random(8));
            } while (LaundryOrder::where('order_code', $orderCode)->exists());

            $order = LaundryOrder::create([
                'order_code' => $orderCode,
                'user_id' => $request->user()->id,
                'laundry_service_id' => $service->id,
                'estimated_weight' => $validated['estimated_weight'],
                'price_per_kg' => $service->price_per_kg,
                'total_price' => null,
                'order_type' => 'mobile',
                'status' => 'Pending Drop-off',
                'notes' => $validated['notes'] ?? null,
            ]);

            // Record the initial order status
            OrderStatusHistory::create([
                'laundry_order_id' => $order->id,
                'updated_by' => null,
                'status' => 'Pending Drop-off',
                'remarks' => 'Laundry order submitted by customer.'
            ]);

            return $order;
        });

        $order->load([
            'laundryService',
            'statusHistories'
        ]);

        return response()->json([
            'message' => 'Laundry order placed successfully.',
            'data' => new LaundryOrderResource($order)
        ], 201);
    }

    // Display one order belonging to the logged-in customer
    public function show(Request $request, $id)
    {
        $order = LaundryOrder::with([
            'laundryService',
            'statusHistories'
        ])
            ->where('user_id', $request->user()->id)
            ->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Laundry order not found.'
            ], 404);
        }

        return response()->json([
            'message' => 'Laundry order retrieved successfully.',
            'data' => new LaundryOrderResource($order)
        ]);
    }

    // Cancel an order that has not yet been received at the shop
    public function cancel(Request $request, $id)
    {
        $order = LaundryOrder::where('user_id', $request->user()->id)
            ->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Laundry order not found.'
            ], 404);
        }

        if ($order->status !== 'Pending Drop-off') {
            return response()->json([
                'message' => 'Only pending drop-off orders can be cancelled.'
            ], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update([
                'status' => 'Cancelled'
            ]);

            OrderStatusHistory::create([
                'laundry_order_id' => $order->id,
                'updated_by' => null,
                'status' => 'Cancelled',
                'remarks' => 'Order cancelled by customer.'
            ]);
        });

        $order->load([
            'laundryService',
            'statusHistories'
        ]);

        return response()->json([
            'message' => 'Laundry order cancelled successfully.',
            'data' => new LaundryOrderResource($order)
        ]);
    }
}
