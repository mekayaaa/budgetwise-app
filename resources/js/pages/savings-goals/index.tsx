
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

type SavingsGoal = {
    id: number;
    title: string;
    target_amount: number;
    current_amount: number;
    target_date: string | null;
    contributions: Contribution[];
};

type Contribution = {
    id: number;
    amount: number | string;
    note: string | null;
    created_at: string;
};

type PageProps = {
    goals: SavingsGoal[];
};

export default function SavingsGoals({ goals }: PageProps) {
    const [editingGoal, setEditingGoal] = useState<number | null>(null);
    const [addingMoneyGoal, setAddingMoneyGoal] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: '',
        target_amount: '',
        current_amount: '0',
        target_date: '',
    });

    const {
        data: contributionData,
        setData: setContributionData,
        post: postContribution,
        processing: contributionProcessing,
        errors: contributionErrors,
        reset: resetContribution,
    } = useForm({ amount: '' });

    const formatMoney = (amount: number) =>
        `\u20B1${amount.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const totalTarget = goals.reduce(
        (total, goal) => total + Number(goal.target_amount),
        0,
    );

    const totalSaved = goals.reduce(
        (total, goal) => total + Number(goal.current_amount),
        0,
    );

    const startEdit = (goal: SavingsGoal) => {
        setEditingGoal(goal.id);
        setData({
            title: goal.title,
            target_amount: String(goal.target_amount),
            current_amount: String(goal.current_amount),
            target_date: goal.target_date ?? '',
        });
    };

    const cancelEdit = () => {
        setEditingGoal(null);
        reset();
        clearForm();
    };

    const clearForm = () => {
        setData({
            title: '',
            target_amount: '',
            current_amount: '0',
            target_date: '',
        });
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (editingGoal) {
            put(`/savings-goals/${editingGoal}`, {
                onSuccess: () => {
                    setEditingGoal(null);
                    reset();
                    clearForm();
                },
            });
        } else {
            post('/savings-goals', {
                onSuccess: () => {
                    reset();
                    clearForm();
                },
            });
        }
    };

    const deleteGoal = (id: number) => {
        if (confirm('Are you sure you want to delete this savings goal?')) {
            router.delete(`/savings-goals/${id}`);
        }
    };

    const addMoney = (event: React.FormEvent, goalId: number) => {
        event.preventDefault();

        postContribution(`/savings-goals/${goalId}/contributions`, {
            preserveScroll: true,
            onSuccess: () => {
                resetContribution();
                setAddingMoneyGoal(null);
            },
        });
    };

    return (
        <>
            <Head title="Savings Goals" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold">Savings Goals</h1>
                    <p className="text-muted-foreground">
                        Set financial goals and track your savings progress.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground">
                            Total Target
                        </p>
                        <h2 className="mt-2 text-2xl font-bold">
                            ₱{totalTarget.toLocaleString('en-PH', {
                                minimumFractionDigits: 2,
                            })}
                        </h2>
                    </div>

                    <div className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground">
                            Total Saved
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-green-600">
                            ₱{totalSaved.toLocaleString('en-PH', {
                                minimumFractionDigits: 2,
                            })}
                        </h2>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-xl border p-5"
                >
                    <h2 className="text-lg font-semibold">
                        {editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
                    </h2>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Goal Name
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="e.g. New Laptop"
                            className="w-full rounded-lg border bg-background p-2"
                            required
                        />
                        {errors.title && (
                            <p className="text-sm text-red-500">{errors.title}</p>
                        )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                Target Amount (₱)
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={data.target_amount}
                                onChange={(e) =>
                                    setData('target_amount', e.target.value)
                                }
                                className="w-full rounded-lg border bg-background p-2"
                                required
                            />
                            {errors.target_amount && (
                                <p className="text-sm text-red-500">
                                    {errors.target_amount}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                Current Savings (₱)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                disabled={!!editingGoal}
                                value={data.current_amount}
                                onChange={(e) =>
                                    setData('current_amount', e.target.value)
                                }
                                className="w-full rounded-lg border bg-background p-2"
                                required
                            />
                            {errors.current_amount && (
                                <p className="text-sm text-red-500">
                                    {errors.current_amount}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Target Date (Optional)
                        </label>
                        <input
                            type="date"
                            value={data.target_date}
                            onChange={(e) =>
                                setData('target_date', e.target.value)
                            }
                            className="w-full rounded-lg border bg-background p-2"
                        />
                        {errors.target_date && (
                            <p className="text-sm text-red-500">
                                {errors.target_date}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-primary px-5 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            {processing
                                ? 'Saving...'
                                : editingGoal
                                  ? 'Update Goal'
                                  : 'Save Goal'}
                        </button>

                        {editingGoal && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded-lg border px-5 py-2"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <section className="space-y-4">
                    <h2 className="text-lg font-semibold">
                        Your Savings Goals
                    </h2>

                    {goals.length === 0 ? (
                        <div className="rounded-xl border p-8 text-center">
                            <p className="font-medium">
                                No savings goals yet.
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create your first savings goal above.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {goals.map((goal) => {
                                const target = Number(goal.target_amount);
                                const saved = Number(goal.current_amount);
                                const remaining = Math.max(target - saved, 0);
                                const progress =
                                    target > 0
                                        ? Math.min((saved / target) * 100, 100)
                                        : 0;

                                return (
                                    <div
                                        key={goal.id}
                                        className="space-y-4 rounded-xl border p-5"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {goal.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {goal.target_date
                                                        ? `Target date: ${goal.target_date}`
                                                        : 'No target date'}
                                                </p>
                                            </div>

                                            <span className="text-sm font-semibold">
                                                {progress.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>

                                        <div className="flex justify-between gap-2 text-sm">
                                            <span>
                                                ₱{saved.toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })} saved
                                            </span>
                                            <span className="text-muted-foreground">
                                                of ₱{target.toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 text-sm">
                                            <span className="text-muted-foreground">Remaining</span>
                                            <span className="font-medium">{formatMoney(remaining)}</span>
                                        </div>

                                        {addingMoneyGoal === goal.id && (
                                            <form
                                                onSubmit={(event) => addMoney(event, goal.id)}
                                                className="space-y-2 rounded-lg border p-3"
                                            >
                                                <label className="block text-sm font-medium">
                                                    Amount to add
                                                </label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={contributionData.amount}
                                                        onChange={(event) =>
                                                            setContributionData('amount', event.target.value)
                                                        }
                                                        className="min-w-0 flex-1 rounded-lg border bg-background p-2"
                                                        placeholder="Enter amount"
                                                        required
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={contributionProcessing}
                                                        className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                                                    >
                                                        {contributionProcessing ? 'Saving...' : 'Save'}
                                                    </button>
                                                </div>
                                                {contributionErrors.amount && (
                                                    <p className="text-sm text-red-500">
                                                        {contributionErrors.amount}
                                                    </p>
                                                )}
                                            </form>
                                        )}

                                        <details className="rounded-lg border p-3">
                                            <summary className="cursor-pointer text-sm font-medium">
                                                Contribution history ({goal.contributions.length})
                                            </summary>
                                            {goal.contributions.length === 0 ? (
                                                <p className="mt-3 text-sm text-muted-foreground">
                                                    No contributions recorded yet.
                                                </p>
                                            ) : (
                                                <ul className="mt-3 divide-y">
                                                    {goal.contributions.map((contribution) => (
                                                        <li
                                                            key={contribution.id}
                                                            className="flex justify-between gap-3 py-2 text-sm"
                                                        >
                                                            <span>
                                                                {contribution.note || 'Contribution'}
                                                                <span className="ml-2 text-muted-foreground">
                                                                    {new Date(contribution.created_at).toLocaleDateString()}
                                                                </span>
                                                            </span>
                                                            <span className="shrink-0 font-medium">
                                                                {formatMoney(Number(contribution.amount))}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </details>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    resetContribution();
                                                    setAddingMoneyGoal(
                                                        addingMoneyGoal === goal.id ? null : goal.id,
                                                    );
                                                }}
                                                className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
                                            >
                                                {addingMoneyGoal === goal.id ? 'Cancel Add Money' : 'Add Money'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(goal)}
                                                className="rounded-lg border px-4 py-2 text-sm"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteGoal(goal.id)}
                                                className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
