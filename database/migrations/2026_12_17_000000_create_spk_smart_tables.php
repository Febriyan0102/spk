<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table): void {
            $table->id();
            $table->string('employee_code', 30)->unique();
            $table->string('name', 150);
            $table->string('position', 100)->default('Sales');
            $table->string('branch', 150)->nullable();
            $table->string('phone', 30)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('criteria', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 10)->unique();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->decimal('weight', 5, 2);
            $table->enum('attribute_type', ['benefit', 'cost'])->default('benefit');
            $table->string('measurement_unit', 50)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('criterion_parameters', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('criterion_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('score');
            $table->string('label', 100);
            $table->decimal('min_value', 12, 4)->nullable();
            $table->decimal('max_value', 12, 4)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
            $table->unique(['criterion_id', 'score']);
        });

        Schema::create('assessment_periods', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 150);
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('status', ['draft', 'open', 'closed'])->default('draft');
            $table->timestamps();
        });

        Schema::create('assessments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('assessment_period_id')->constrained()->restrictOnDelete();
            $table->foreignId('employee_id')->constrained()->restrictOnDelete();
            $table->enum('status', ['draft', 'finalized'])->default('draft');
            $table->text('notes')->nullable();
            $table->timestamp('assessed_at')->nullable();
            $table->timestamps();
            $table->unique(['assessment_period_id', 'employee_id']);
        });

        Schema::create('assessment_scores', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('assessment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('criterion_id')->constrained()->restrictOnDelete();
            $table->decimal('raw_value', 12, 4)->nullable();
            $table->unsignedTinyInteger('rating')->nullable();
            $table->decimal('utility', 12, 6)->nullable();
            $table->decimal('weighted_score', 12, 6)->nullable();
            $table->timestamps();
            $table->unique(['assessment_id', 'criterion_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessment_scores');
        Schema::dropIfExists('assessments');
        Schema::dropIfExists('assessment_periods');
        Schema::dropIfExists('criterion_parameters');
        Schema::dropIfExists('criteria');
        Schema::dropIfExists('employees');
    }
};
