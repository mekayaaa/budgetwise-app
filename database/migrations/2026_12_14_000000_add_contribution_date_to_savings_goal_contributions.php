<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('savings_goal_contributions', function (Blueprint $table) {
            $table->date('contribution_date')->nullable();
        });

        DB::table('savings_goal_contributions')
            ->orderBy('id')
            ->chunkById(100, function ($contributions): void {
                foreach ($contributions as $contribution) {
                    DB::table('savings_goal_contributions')
                        ->where('id', $contribution->id)
                        ->update([
                            // Keep each existing history date as it was displayed from created_at.
                            'contribution_date' => substr(
                                (string) $contribution->created_at,
                                0,
                                10,
                            ),
                        ]);
                }
            });
    }

    public function down(): void
    {
        Schema::table('savings_goal_contributions', function (Blueprint $table) {
            $table->dropColumn('contribution_date');
        });
    }
};
