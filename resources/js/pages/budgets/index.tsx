
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

type Category = {
    id: number;
    name: string;
    type: 'income' | 'expense';
};

type Budget = {
    id: number;
    category_id: number;
    category: string;
    amount: number;
    spent: number;
    remaining: number;
};

type PageProps = {
    budgets: Budget[];
    categories: Category[];
    month: number;
    year: number;
};

const monthNames = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
];

export default function Budgets({
    budgets,
    categories,
    month,
    year,
}: PageProps) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        category_id: '',
        amount: '',
        month: month.toString(),
        year: year.toString(),
    });

    const totalBudget = budgets.reduce(
        (total, budget) => total + budget.amount, 0,
    );

    const totalSpent = budgets.reduce(
        (total, budget) => total + budget.spent, 0,
    );

    const totalRemaining = totalBudget - totalSpent;

    function submit(e: React.FormEvent) {
        e.preventDefault();

        if (editingId) {
            put(`/budgets/${editingId}`, {
                onSuccess: () => {
                    setData({
                        category_id: '',
                        amount: '',
                        month: month.toString(),
                        year: year.toString(),
                    });
                    setEditingId(null);
                },
            });
        } else {
            post('/budgets', {
                onSuccess: () => setData({
                    category_id: '',
                    amount: '',
                    month: month.toString(),
                    year: year.toString(),
                }),
            });
        }
    }

    function editBudget(budget: Budget) {
        setEditingId(budget.id);
        setData({
            category_id: budget.category_id.toString(),
            amount: budget.amount.toString(),
            month: month.toString(),
            year: year.toString(),
        });
    }

    function deleteBudget(id: number) {
        if (window.confirm('Are you sure you want to delete this budget?')) {
            router.delete(`/budgets/${id}`);
        }
    }

    function cancelEdit() {
        reset();
        setEditingId(null);
    }

    function changeMonth(value: number) {
        setData('month', value.toString());
        setData('year', year.toString());
        router.get('/budgets', {
            month: value,
            year,
        });
    }

    function formatMoney(value: number) {
        return `₱${value.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    }

    return (
        <>
            <Head title="Budget Planner" />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold">Budget Planner</h1>
                    <p className="text-sm text-muted-foreground">
                        Set spending limits and monitor your monthly expenses.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-sm font-medium">
                        Select Month:
                    </label>

                    <select
                        value={month}
                        onChange={(e) => changeMonth(Number(e.target.value))}
                        className="rounded-md border border-input bg-background p-2"
                    >
                        {monthNames.map((name, index) => (
                            <option key={index} value={index + 1}>
                                {name}
                            </option>
                        ))}
                    </select>

                    <span className="text-sm text-muted-foreground">
                        {year}
                    </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/30">
                        <p className="text-sm text-muted-foreground">
                            Total Budget
                        </p>
                        <h2 className="mt-2 text-2xl font-bold">
                            {formatMoney(totalBudget)}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-5 dark:border-rose-900 dark:bg-rose-950/30">
                        <p className="text-sm text-muted-foreground">
                            Total Spent
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-red-500">
                            {formatMoney(totalSpent)}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                        <p className="text-sm text-muted-foreground">
                            Remaining Budget
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-green-600">
                            {formatMoney(totalRemaining)}
                        </h2>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25"
                >
                    <h2 className="text-lg font-semibold">
                        {editingId ? 'Edit Budget' : 'Create Monthly Budget'}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Expense Category
                            </label>

                            <select
                                required
                                disabled={!!editingId}
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className="w-full rounded-md border border-input bg-background p-2"
                            >
                                <option value="">Select category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {errors.category_id && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.category_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Monthly Limit (₱)
                            </label>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                required
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                placeholder="Enter budget amount"
                                className="w-full rounded-md border border-input bg-background p-2"
                            />

                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.amount}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                        >
                            {processing
                                ? 'Saving...'
                                : editingId
                                  ? 'Update Budget'
                                  : 'Save Budget'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded-md border border-border px-5 py-2 text-sm"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">
                        {monthNames[month - 1]} Budget Overview
                    </h2>

                    {budgets.length === 0 ? (
                        <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-8 text-center dark:border-orange-900 dark:bg-orange-950/25">
                            <p className="text-muted-foreground">
                                No budgets created for this month yet.
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create your first monthly budget above.
                            </p>
                        </div>
                    ) : (
                        budgets.map((budget) => {
                            const percentage = budget.amount > 0
                                ? (budget.spent / budget.amount) * 100
                                : 0;

                            const isOverBudget = budget.spent > budget.amount;

                            return (
                                <div
                                    key={budget.id}
                                    className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold">
                                                {budget.category}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {formatMoney(budget.spent)} spent of{' '}
                                                {formatMoney(budget.amount)}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className={`font-semibold ${
                                                isOverBudget
                                                    ? 'text-red-500'
                                                    : 'text-green-600'
                                            }`}>
                                                {formatMoney(budget.remaining)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {isOverBudget ? 'Over budget' : 'Remaining'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="h-3 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className={`h-full rounded-full ${
                                                isOverBudget
                                                    ? 'bg-red-500'
                                                    : 'bg-primary'
                                            }`}
                                            style={{
                                                width: `${Math.min(percentage, 100)}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                        <span className="text-muted-foreground">
                                            {percentage.toFixed(1)}% used
                                        </span>

                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() => editBudget(budget)}
                                                className="text-primary hover:underline"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteBudget(budget.id)}
                                                className="text-red-500 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </>
    );
}
