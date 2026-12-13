import { Head, router, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import {
    showActionFeedback,
    showFormError,
    showRequestFailure,
} from '@/components/action-feedback';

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
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export default function Budgets({
    budgets,
    categories,
    month,
    year,
}: PageProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [validationErrors, setValidationErrors] = useState<
        Partial<Record<'category_id' | 'amount', string>>
    >({});
    const formRef = useRef<HTMLFormElement>(null);
    const submittingRef = useRef(false);
    const deletingRef = useRef(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            category_id: '',
            amount: '',
            month: month.toString(),
            year: year.toString(),
        });

    const totalBudget = budgets.reduce(
        (total, budget) => total + budget.amount,
        0,
    );

    const totalSpent = budgets.reduce(
        (total, budget) => total + budget.spent,
        0,
    );

    const totalRemaining = totalBudget - totalSpent;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (submittingRef.current) return;

        const amount = Number(data.amount);
        const nextErrors: typeof validationErrors = {};
        if (!editingId && !data.category_id) {
            nextErrors.category_id = 'Please choose an expense category.';
        }
        if (!Number.isFinite(amount) || amount <= 0) {
            nextErrors.amount =
                'Enter a valid budget amount greater than zero.';
        }
        setValidationErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }
        submittingRef.current = true;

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
                    showActionFeedback(
                        'success',
                        'Budget updated successfully.',
                    );
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        } else {
            post('/budgets', {
                onSuccess: () => {
                    setData({
                        category_id: '',
                        amount: '',
                        month: month.toString(),
                        year: year.toString(),
                    });
                    showActionFeedback('success', 'Budget saved successfully.');
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        }
    }

    function editBudget(budget: Budget) {
        setEditingId(budget.id);
        setValidationErrors({});
        setData({
            category_id: budget.category_id.toString(),
            amount: budget.amount.toString(),
            month: month.toString(),
            year: year.toString(),
        });
        requestAnimationFrame(() =>
            formRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            }),
        );
    }

    function deleteBudget() {
        if (deleteId === null || deletingRef.current) return;
        deletingRef.current = true;

        router.delete(`/budgets/${deleteId}`, {
            onStart: () => setDeleting(true),
            onSuccess: () =>
                showActionFeedback('success', 'Budget deleted successfully.'),
            onError: showFormError,
            onHttpException: showRequestFailure,
            onNetworkError: showRequestFailure,
            onFinish: () => {
                setDeleting(false);
                deletingRef.current = false;
                setDeleteId(null);
            },
        });
    }

    function cancelEdit() {
        reset();
        setValidationErrors({});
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
                    <label className="text-sm font-medium">Select Month:</label>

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
                    ref={formRef}
                    onSubmit={submit}
                    noValidate
                    className={`space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 transition-shadow duration-300 dark:border-orange-900 dark:bg-orange-950/25 ${editingId ? 'ring-2 ring-orange-400/40' : ''}`}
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
                                onChange={(e) => {
                                    setValidationErrors((current) => ({
                                        ...current,
                                        category_id: undefined,
                                    }));
                                    clearErrors('category_id');
                                    setData('category_id', e.target.value);
                                }}
                                className="w-full rounded-md border border-input bg-background p-2"
                            >
                                <option value="">Select category</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {(validationErrors.category_id ||
                                errors.category_id) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {validationErrors.category_id ||
                                        errors.category_id}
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
                                onChange={(e) => {
                                    setValidationErrors((current) => ({
                                        ...current,
                                        amount: undefined,
                                    }));
                                    clearErrors('amount');
                                    setData('amount', e.target.value);
                                }}
                                placeholder="Enter budget amount"
                                className="w-full rounded-md border border-input bg-background p-2"
                            />

                            {(validationErrors.amount || errors.amount) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {validationErrors.amount || errors.amount}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg border border-green-100 bg-green-900/90 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-green-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                        >
                            {processing && (
                                <LoaderCircle className="size-4 animate-spin" />
                            )}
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
                                className="rounded-md border border-border px-5 py-2 text-sm transition-all duration-150 hover:scale-[1.02] hover:bg-muted active:scale-[0.98]"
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
                            const percentage =
                                budget.amount > 0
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
                                                {formatMoney(budget.spent)}{' '}
                                                spent of{' '}
                                                {formatMoney(budget.amount)}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p
                                                className={`font-semibold ${
                                                    isOverBudget
                                                        ? 'text-red-500'
                                                        : 'text-green-600'
                                                }`}
                                            >
                                                {formatMoney(budget.remaining)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {isOverBudget
                                                    ? 'Over budget'
                                                    : 'Remaining'}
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
                                                onClick={() =>
                                                    editBudget(budget)
                                                }
                                                className="rounded px-2 py-1 text-primary transition-all duration-150 hover:scale-[1.03] hover:bg-primary/10 active:scale-[0.97]"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteId(budget.id)
                                                }
                                                className="rounded px-2 py-1 text-red-600 transition-all duration-150 hover:scale-[1.03] hover:bg-red-500/10 active:scale-[0.97]"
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
            <ConfirmDeleteDialog
                open={deleteId !== null}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete this budget?"
                description="This budget will be permanently removed. This action cannot be undone."
                processing={deleting}
                onConfirm={deleteBudget}
            />
        </>
    );
}
