<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user = request()->user();

        // Calculate total income and expenses.
        $totalIncome = (float) $user->transactions()
            ->where('type', 'income')
            ->sum('amount');

        $totalExpenses = (float) $user->transactions()
            ->where('type', 'expense')
            ->sum('amount');

        $balance = $totalIncome - $totalExpenses;

        // Get the last six months of transactions.
        $startDate = now()->startOfMonth()->subMonths(5);

        $monthlyTransactions = $user->transactions()
            ->whereDate('transaction_date', '>=', $startDate)
            ->get(['type', 'amount', 'transaction_date']);

        $monthlyOverview = collect(range(5, 0))
            ->map(function ($monthsAgo) use ($monthlyTransactions) {
                $date = now()->startOfMonth()->subMonths($monthsAgo);

                $transactions = $monthlyTransactions->filter(
                    fn ($transaction) =>
                        Carbon::parse($transaction->transaction_date)->format('Y-m')
                        === $date->format('Y-m')
                );

                return [
                    'month' => $date->format('M'),
                    'income' => (float) $transactions
                        ->where('type', 'income')->sum('amount'),
                    'expenses' => (float) $transactions
                        ->where('type', 'expense')->sum('amount'),
                ];
            })
            ->values();

        // Get current month's budgets.
        $month = now()->month;
        $year = now()->year;

        $budgets = $user->budgets()
            ->with('category')
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        $spentByCategory = $user->transactions()
            ->where('type', 'expense')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        $budgetOverview = $budgets->map(function ($budget) use ($spentByCategory) {
            $amount = (float) $budget->amount;
            $spent = (float) ($spentByCategory[$budget->category_id] ?? 0);

            return [
                'id' => $budget->id,
                'category' => $budget->category?->name ?? 'Uncategorized',
                'amount' => $amount,
                'spent' => $spent,
                'remaining' => $amount - $spent,
                'percentage' => $amount > 0
                    ? min(($spent / $amount) * 100, 100)
                    : 0,
            ];
        })->values();

        // Get the five most recent transactions.
        $recentTransactions = $user->transactions()
            ->with('category')
            ->latest('transaction_date')
            ->latest('id')
            ->take(5)
            ->get();

        // Get savings goals.
        $savingsGoals = $user->savingsGoals()
            ->latest()
            ->get()
            ->map(function ($goal) {
                $target = (float) $goal->target_amount;
                $saved = (float) $goal->current_amount;

                return [
                    'id' => $goal->id,
                    'title' => $goal->title,
                    'target_amount' => $target,
                    'current_amount' => $saved,
                    'percentage' => $target > 0
                        ? min(($saved / $target) * 100, 100)
                        : 0,
                    'target_date' => $goal->target_date,
                ];
            });

        return Inertia::render('dashboard', [
            'summary' => [
                'totalIncome' => $totalIncome,
                'totalExpenses' => $totalExpenses,
                'balance' => $balance,
            ],
            'monthlyOverview' => $monthlyOverview,
            'budgets' => $budgetOverview,
            'recentTransactions' => $recentTransactions,
            'savingsGoals' => $savingsGoals,
        ]);
    }
}

