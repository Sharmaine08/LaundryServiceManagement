<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LaundryOrderController;
use App\Http\Controllers\Api\LaundryServiceController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderStatusController;

// Public authentication routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public laundry service routes
Route::get('/services', [LaundryServiceController::class, 'index']);
Route::get('/services/{id}', [LaundryServiceController::class, 'show']);

// Protected authentication routes
Route::middleware('auth:sanctum')->group(function () {
Route::post('/logout', [AuthController::class, 'logout']);

        // Laundry orders
Route::get('/orders', [LaundryOrderController::class, 'index']);
Route::post('/orders', [LaundryOrderController::class, 'store']);
Route::get('/orders/{id}', [LaundryOrderController::class, 'show']);
Route::patch('/orders/{id}/cancel', [LaundryOrderController::class, 'cancel']);

// Staff order management
Route::get('/staff/orders', [OrderStatusController::class, 'index']);
Route::patch('/staff/orders/{id}/status', [OrderStatusController::class, 'updateStatus']);

// Customer notifications
Route::get('/notifications', [NotificationController::class, 'index']);
Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);

});