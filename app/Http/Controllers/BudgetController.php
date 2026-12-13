<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class BudgetController extends Controller
{
    public function index(): Response
    {
        $user = request()->user();

        $month = (int) request('month', now()->month);
        $year = (int) request('year', now()->year);

        $budgets = $user->budgets()
            ->with('category')
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->map(function ($budget) use ($user) {
                $spent = $user->transactions()
                    ->where('category_id', $budget->category_id)
                    ->where('type', 'expense')
                    ->whereMonth('transaction_date', $budget->month)
                    ->whereYear('transaction_date', $budget->year)
                    ->sum('amount');

                return [
                    'id' => $budget->id,
                    'category_id' => $budget->category_id,
                    'category' => $budget->category->name,
                    'amount' => (float) $budget->amount,
                    'spent' => (float) $spent,
                    'remaining' => (float) $budget->amount - (float) $spent,
                ];
            });

        return Inertia::render('budgets/index', [
            'budgets' => $budgets,
            'categories' => $user->categories()
                ->where('type', 'expense')
                ->orderBy('name')
                ->get(),
            'month' => $month,
            'year' => $year,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2020', 'max:2100'],
        ]);

        $category = $request->user()
            ->categories()
            ->where('type', 'expense')
            ->findOrFail($validated['category_id']);

        $request->user()->budgets()->updateOrCreate(
            [
                'category_id' => $category->id,
                'month' => $validated['month'],
                'year' => $validated['year'],
            ],
            [
                'amount' => $validated['amount'],
            ]
        );

        return redirect()->route('budgets.index', [
            'month' => $validated['month'],
            'year' => $validated['year'],
        ])
            ->with('success', 'Budget saved successfully.');
    }

    public function update(Request $request, Budget $budget): RedirectResponse
    {
        $budget = $request->user()
            ->budgets()
            ->findOrFail($budget->id);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $budget->update($validated);

        return redirect()->route('budgets.index', [
            'month' => $budget->month,
            'year' => $budget->year,
        ])->with('success', 'Budget updated successfully.');
    }

    public function destroy(Request $request, Budget $budget): RedirectResponse
    {
        $budget = $request->user()
            ->budgets()
            ->findOrFail($budget->id);

        $month = $budget->month;
        $year = $budget->year;
        $budget->delete();

        return redirect()->route('budgets.index', [
            'month' => $month,
            'year' => $year,
        ])
            ->with('success', 'Budget deleted successfully.');
    }
}
