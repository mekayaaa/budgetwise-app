<?php

use App\Http\Controllers\TransactionController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\SavingsGoalController;
use App\Http\Controllers\EconomicInsightController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

    Route::resource('transactions', TransactionController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    Route::resource('budgets', BudgetController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    Route::resource('savings-goals', SavingsGoalController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    Route::post('savings-goals/{savingsGoal}/contributions', [SavingsGoalController::class, 'storeContribution'])
        ->name('savings-goals.contributions.store');
    Route::get('/economic-insights', [EconomicInsightController::class, 'index'])
        ->name('economic-insights.index');
});

require __DIR__.'/settings.php';
