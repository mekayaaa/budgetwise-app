<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('savings_goal_contributions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('savings_goal_id')
                ->constrained('savings_goals')
                ->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('note')->nullable();
            $table->timestamps();
        });

        $timestamp = now();

        DB::table('savings_goals')
            ->where('current_amount', '>', 0)
            ->get(['id', 'current_amount'])
            ->each(fn ($goal) => DB::table('savings_goal_contributions')->insert([
                'savings_goal_id' => $goal->id,
                'amount' => $goal->current_amount,
                'note' => 'Starting savings',
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]));
    }

    public function down(): void
    {
        Schema::dropIfExists('savings_goal_contributions');
    }
};
