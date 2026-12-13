<?php

namespace App\Http\Controllers;

use App\Models\SavingsGoal;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SavingsGoalController extends Controller
{
    public function index(): Response
    {
        $goals = request()->user()
            ->savingsGoals()
            ->with(['contributions' => fn ($query) => $query->latest()])
            ->latest()
            ->get();

        return Inertia::render('savings-goals/index', [
            'goals' => $goals,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:0.01'],
            'current_amount' => ['nullable', 'numeric', 'min:0'],
            'target_date' => ['nullable', 'date'],
        ]);

        DB::transaction(function () use ($request, $validated): void {
            $goal = $request->user()->savingsGoals()->create([
                ...$validated,
                'current_amount' => $validated['current_amount'] ?? 0,
            ]);

            if ((float) $goal->current_amount > 0) {
                $goal->contributions()->create([
                    'amount' => $goal->current_amount,
                    'note' => 'Starting savings',
                    'contribution_date' => today()->toDateString(),
                ]);
            }
        });

        return redirect()->route('savings-goals.index')
            ->with('success', 'Savings goal created successfully.');
    }

    public function update(Request $request, SavingsGoal $savingsGoal): RedirectResponse
    {
        $savingsGoal = $request->user()
            ->savingsGoals()
            ->findOrFail($savingsGoal->id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:0.01'],
            'target_date' => ['nullable', 'date'],
        ]);

        $savingsGoal->update($validated);

        return redirect()->route('savings-goals.index')
            ->with('success', 'Savings goal updated successfully.');
    }

    public function storeContribution(Request $request, SavingsGoal $savingsGoal): RedirectResponse
    {
        $goal = $request->user()
            ->savingsGoals()
            ->findOrFail($savingsGoal->id);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        DB::transaction(function () use ($goal, $validated): void {
            $goal->contributions()->create([
                'amount' => $validated['amount'],
                'contribution_date' => today()->toDateString(),
            ]);

            $goal->increment('current_amount', $validated['amount']);
        });

        return redirect()->route('savings-goals.index')
            ->with('success', 'Money added to your savings goal.');
    }

    public function destroy(Request $request, SavingsGoal $savingsGoal): RedirectResponse
    {
        $savingsGoal = $request->user()
            ->savingsGoals()
            ->findOrFail($savingsGoal->id);

        $savingsGoal->delete();

        return redirect()->route('savings-goals.index')
            ->with('success', 'Savings goal deleted successfully.');
    }
}
