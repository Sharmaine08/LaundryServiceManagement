<?php

namespace App\Http\Controllers;

use App\Models\LaundryOrder;
use App\Models\OrderStatusHistory;
use App\Notifications\OrderStatusUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class StaffOrderController extends Controller
{
    private function checkStaff()
    {
        if (!Auth::check() || Auth::user()->role !== 'staff') {
            Auth::logout();

            return redirect('/staff/login');
        }

        return null;
    }

    public function index(Request $request)
    {
        if ($redirect = $this->checkStaff()) {
            return $redirect;
        }

        $query = LaundryOrder::with([
            'user',
            'laundryService',
            'statusHistories.updatedBy'
        ])->latest();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('order_code', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        $orders = $query->paginate(15)->withQueryString();

        $statuses = [
            'Pending Drop-off',
            'Received at Shop',
            'Washing',
            'Drying',
            'Folding',
            'Ready for Pickup',
            'Received by Customer',
            'Cancelled',
        ];

        return view('staff.dashboard', compact('orders', 'statuses'));
    }

    public function update(Request $request, $id)
    {
        if ($redirect = $this->checkStaff()) {
            return $redirect;
        }

        $validated = $request->validate([
            'status' => 'required|in:Pending Drop-off,Received at Shop,Washing,Drying,Folding,Ready for Pickup,Received by Customer,Cancelled',
            'actual_weight' => 'nullable|numeric|gt:0',
            'remarks' => 'nullable|string|max:1000',
        ]);

        $order = LaundryOrder::with('user')->findOrFail($id);

        if (
            $order->status === 'Cancelled' ||
            $order->status === 'Received by Customer'
        ) {
            return back()->withErrors([
                'status' => 'This order is already closed and cannot be updated.',
            ]);
        }

        if (
            $validated['status'] === 'Received at Shop' &&
            empty($validated['actual_weight']) &&
            empty($order->actual_weight)
        ) {
            return back()->withErrors([
                'actual_weight' => 'Please enter the actual laundry weight when receiving the order.',
            ]);
        }

        DB::transaction(function () use ($order, $validated) {

            $oldStatus = $order->status;
            $newStatus = $validated['status'];

            $actualWeight = $validated['actual_weight']
                ?? $order->actual_weight;

            $updateData = [
                'status' => $newStatus,
            ];

            if ($actualWeight !== null) {
                $updateData['actual_weight'] = $actualWeight;
                $updateData['total_price'] =
                    round((float) $actualWeight * (float) $order->price_per_kg, 2);
            }

            $order->update($updateData);

            // Only create history and notify customer when status changes.
            if ($oldStatus !== $newStatus) {

                $remarks = $validated['remarks']
                    ?? 'Status updated by staff.';

                OrderStatusHistory::create([
                    'laundry_order_id' => $order->id,
                    'updated_by' => Auth::id(),
                    'status' => $newStatus,
                    'remarks' => $remarks,
                ]);

                // Automatically send a database notification to the customer.
                $order->user->notify(
                    new OrderStatusUpdated(
                        $order->order_code,
                        $newStatus,
                        $remarks
                    )
                );
            }
        });

        return back()->with(
            'success',
            'Laundry order updated successfully! Customer notification sent.'
        );
    }
}
