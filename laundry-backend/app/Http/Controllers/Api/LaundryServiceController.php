<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LaundryServiceResource;
use App\Models\LaundryService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class LaundryServiceController extends Controller
{
    use ApiResponse;

    // Display all active laundry services
    public function index()
    {
        $services = LaundryService::where('is_active', true)
            ->latest()
            ->get();

        return LaundryServiceResource::collection($services);
    }

    // Display one laundry service
    public function show($id)
    {
        $service = LaundryService::where('is_active', true)
            ->find($id);

        if (!$service) {
            return $this->errorResponse(
                'Laundry service not found.',
                404
            );
        }

        return new LaundryServiceResource($service);
    }
}
