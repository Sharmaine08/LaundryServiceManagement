<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaundryOrderResource;
use App\Models\LaundryOrder;
use App\Models\OrderStatusHistory;
use App\Notifications\OrderStatusUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderStatusController extends Controller
{
    // Check if the logged-in user is staff
    private function checkStaff(Request $request)
    {
        if (!$request->user() || $request->user()->role !== 'staff') {
            return response()->json([
                'message' => 'Only staff members can perform this action.'
            ], 403);
        }

        return null;
    }

    // Display all laundry orders
    public function index(Request $request)
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }

        $orders = LaundryOrder::with([
            'user:id,name,email',
            'laundryService',
            'statusHistories'
        ])->latest()->get();

        return response()->json([
            'message' => 'Laundry orders retrieved successfully.',
            'data' => $orders
        ]);
    }

    // Update order status and actual weight
    public function updateStatus(Request $request, $id)
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'Received at Shop',
                    'Washing',
                    'Drying',
                    'Folding',
                    'Ready for Pickup',
                    'Received by Customer',
                    'Cancelled'
                ])
            ],
            'actual_weight' => [
                'nullable',
                'numeric',
                'gt:0',
                'required_if:status,Ready for Pickup'
            ],
            'remarks' => 'nullable|string|max:1000',
        ]);

        $order = LaundryOrder::with('user')->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Laundry order not found.'
            ], 404);
        }

        // Prevent updates to completed or cancelled orders
        if (in_array($order->status, [
            'Received by Customer',
            'Cancelled'
        ])) {
            return response()->json([
                'message' => 'This order can no longer be updated.'
            ], 422);
        }

        DB::transaction(function () use ($order, $validated, $request) {
            $updates = [
                'status' => $validated['status']
            ];

            // Calculate final price using actual weight
            if (isset($validated['actual_weight'])) {
                $updates['actual_weight'] = $validated['actual_weight'];

                $updates['total_price'] =
                    (float) $validated['actual_weight'] *
                    (float) $order->price_per_kg;
            }

            $order->update($updates);

            // Save the status history
            OrderStatusHistory::create([
                'laundry_order_id' => $order->id,
                'updated_by' => $request->user()->id,
                'status' => $validated['status'],
                'remarks' => $validated['remarks'] ?? null,
            ]);
        });

        $order->refresh();

        $order->load([
            'user',
            'laundryService',
            'statusHistories'
        ]);

        // Notify the customer about the status update
        $order->user->notify(
            new OrderStatusUpdated(
                $order->order_code,
                $order->status,
                $validated['remarks'] ?? null
            )
        );

        return response()->json([
            'message' => 'Order status updated successfully.',
            'data' => new LaundryOrderResource($order)
        ]);
    }
} 
