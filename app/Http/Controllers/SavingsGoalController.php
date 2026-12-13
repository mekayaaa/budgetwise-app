<?php

namespace App\Http\Controllers;

use App\Models\SavingsGoal;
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

        $request->user()->savingsGoals()->create($validated);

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
            'current_amount' => ['required', 'numeric', 'min:0'],
            'target_date' => ['nullable', 'date'],
        ]);

        $savingsGoal->update($validated);

        return redirect()->route('savings-goals.index')
            ->with('success', 'Savings goal updated successfully.');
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
