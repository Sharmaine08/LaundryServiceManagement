<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
public function up(): void
{
    Schema::create('laundry_orders', function (Blueprint $table) {
        $table->id();
        $table->string('order_code')->unique();

        $table->foreignId('user_id')
            ->constrained('users')
            ->cascadeOnDelete();

        $table->foreignId('laundry_service_id')
            ->constrained('laundry_services')
            ->restrictOnDelete();

        $table->decimal('estimated_weight', 8, 2)->nullable();
        $table->decimal('actual_weight', 8, 2)->nullable();
        $table->decimal('price_per_kg', 10, 2);
        $table->decimal('total_price', 10, 2)->nullable();

        $table->enum('order_type', ['mobile', 'walk_in'])
            ->default('mobile');

        $table->enum('status', [
            'Pending Drop-off',
            'Received at Shop',
            'Washing',
            'Drying',
            'Folding',
            'Ready for Pickup',
            'Received by Customer',
            'Cancelled'
        ])->default('Pending Drop-off');

        $table->text('notes')->nullable();
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('laundry_orders');
    }
};
