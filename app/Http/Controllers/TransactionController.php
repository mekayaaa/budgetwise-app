<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(): Response
    {
        $user = request()->user();

        return Inertia::render('transactions/index', [
            'transactions' => $user->transactions()
                ->with('category')
                ->latest('transaction_date')
                ->paginate(10),

            'categories' => $user->categories()
                ->orderBy('name')
                ->get(),

        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer'],
            'type' => ['required', 'in:income,expense'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['nullable', 'string', 'max:255'],
            'transaction_date' => ['required', 'date'],
        ]);

        $category = $request->user()
            ->categories()
            ->whereKey($validated['category_id'])->firstOrFail();

        if ($category->type !== $validated['type']) {
            return back()->withErrors([
                'category_id' => 'The selected category does not match the transaction type.',
            ]);
        }

        $request->user()->transactions()->create($validated);

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction added successfully.');
    }

    public function update(Request $request, Transaction $transaction): RedirectResponse
    {
        $transaction = $request->user()
            ->transactions()
            ->findOrFail($transaction->id);

        $validated = $request->validate([
            'category_id' => ['required', 'integer'],
            'type' => ['required', 'in:income,expense'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['nullable', 'string', 'max:255'],
            'transaction_date' => ['required', 'date'],
        ]);

        $category = $request->user()
            ->categories()
            ->whereKey($validated['category_id'])->firstOrFail();

        if ($category->type !== $validated['type']) {
            return back()->withErrors([
                'category_id' => 'The selected category does not match the transaction type.',
            ]);
        }

        $transaction->update($validated);

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction updated successfully.');
    }

    public function destroy(Request $request, Transaction $transaction): RedirectResponse
    {
        $transaction = $request->user()
            ->transactions()
            ->findOrFail($transaction->id);

        $transaction->delete();

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction deleted successfully.');
    }
}
