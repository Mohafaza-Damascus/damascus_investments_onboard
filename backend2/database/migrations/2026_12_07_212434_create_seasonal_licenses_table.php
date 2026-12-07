<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seasonal_licenses', function (Blueprint $table) {
            $table->id();

            $table->foreignId('citizen_id')
                ->constrained('citizens')
                ->cascadeOnDelete();

            $table->foreignId('license_type_id')
                ->constrained('types')
                ->cascadeOnDelete();

            $table->foreignId('location_id')
                ->constrained('locations')
                ->cascadeOnDelete();

            $table->date('issue_date');
            $table->date('expiration_date');

            $table->string('status', 20)->default('active');

            $table->text('conditions')->nullable();
            $table->text('notes')->nullable();

            $table->string('location_text', 150)->nullable();

            $table->timestamps();

            $table->index(['location_id', 'status']);
            $table->index(['status', 'expiration_date']);
            $table->index(['issue_date', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seasonal_licenses');
    }
};