<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StaffAuthController;
use App\Http\Controllers\StaffOrderController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/staff/login', [StaffAuthController::class, 'showLogin']);
Route::post('/staff/login', [StaffAuthController::class, 'login']);

Route::get('/staff/dashboard', [StaffOrderController::class, 'index']);
Route::post('/staff/orders/{id}/update', [StaffOrderController::class, 'update']);

Route::post('/staff/logout', [StaffAuthController::class, 'logout']);
