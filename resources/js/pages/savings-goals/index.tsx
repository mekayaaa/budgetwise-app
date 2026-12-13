import { Head, router, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import {
    showActionFeedback,
    showFormError,
    showRequestFailure,
} from '@/components/action-feedback';

type Contribution = {
    id: number;
    amount: number | string;
    note: string | null;
    contribution_date: string;
};

type SavingsGoal = {
    id: number;
    title: string;
    target_amount: number | string;
    current_amount: number | string;
    target_date: string | null;
    contributions: Contribution[];
};

type PageProps = {
    goals: SavingsGoal[];
};

export default function SavingsGoals({ goals }: PageProps) {
    const [editingGoal, setEditingGoal] = useState<number | null>(null);
    const [addingMoneyGoal, setAddingMoneyGoal] = useState<number | null>(null);
    const [deleteGoalId, setDeleteGoalId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [goalValidationErrors, setGoalValidationErrors] = useState<
        Partial<Record<'title' | 'target_amount' | 'current_amount', string>>
    >({});
    const [contributionAmountError, setContributionAmountError] = useState<
        string | null
    >(null);
    const formRef = useRef<HTMLFormElement>(null);
    const submittingRef = useRef(false);
    const contributionSubmittingRef = useRef(false);
    const deletingRef = useRef(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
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
        `₱${amount.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date: string | null) => {
        if (!date) return 'No target date';

        const dateOnly = date.substring(0, 10);
        const [year, month, day] = dateOnly.split('-').map(Number);

        return new Date(year, month - 1, day).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const totalTarget = goals.reduce(
        (total, goal) => total + Number(goal.target_amount),
        0,
    );

    const totalSaved = goals.reduce(
        (total, goal) => total + Number(goal.current_amount),
        0,
    );

    const clearForm = () => {
        setData({
            title: '',
            target_amount: '',
            current_amount: '0',
            target_date: '',
        });
    };

    const clearGoalValidationError = (
        field: 'title' | 'target_amount' | 'current_amount',
    ) => {
        setGoalValidationErrors((current) => ({
            ...current,
            [field]: undefined,
        }));
    };

    const startEdit = (goal: SavingsGoal) => {
        setEditingGoal(goal.id);
        setGoalValidationErrors({});
        setData({
            title: goal.title,
            target_amount: String(goal.target_amount),
            current_amount: String(goal.current_amount),
            target_date: goal.target_date?.substring(0, 10) ?? '',
        });
        requestAnimationFrame(() =>
            formRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            }),
        );
    };

    const cancelEdit = () => {
        setEditingGoal(null);
        setGoalValidationErrors({});
        reset();
        clearForm();
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (submittingRef.current) return;

        const targetAmount = Number(data.target_amount);
        const currentAmount = Number(data.current_amount);
        const validationErrors: typeof goalValidationErrors = {};
        if (!data.title.trim()) {
            validationErrors.title =
                'Please enter a name for this savings goal.';
        }
        if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
            validationErrors.target_amount =
                'Enter a valid target amount greater than zero.';
        }
        if (
            !editingGoal &&
            (data.current_amount.trim() === '' ||
                !Number.isFinite(currentAmount) ||
                currentAmount < 0)
        ) {
            validationErrors.current_amount =
                'Enter current savings of zero or more.';
        }

        setGoalValidationErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        submittingRef.current = true;

        if (editingGoal) {
            put(`/savings-goals/${editingGoal}`, {
                onSuccess: () => {
                    setEditingGoal(null);
                    setGoalValidationErrors({});
                    reset();
                    clearForm();
                    showActionFeedback(
                        'success',
                        'Savings goal updated successfully.',
                    );
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        } else {
            post('/savings-goals', {
                onSuccess: () => {
                    reset();
                    clearForm();
                    setGoalValidationErrors({});
                    showActionFeedback(
                        'success',
                        'Savings goal created successfully.',
                    );
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        }
    };

    const deleteGoal = () => {
        if (deleteGoalId === null || deletingRef.current) return;
        deletingRef.current = true;

        router.delete(`/savings-goals/${deleteGoalId}`, {
            onStart: () => setDeleting(true),
            onSuccess: () =>
                showActionFeedback(
                    'success',
                    'Savings goal deleted successfully.',
                ),
            onError: showFormError,
            onHttpException: showRequestFailure,
            onNetworkError: showRequestFailure,
            onFinish: () => {
                setDeleting(false);
                deletingRef.current = false;
                setDeleteGoalId(null);
            },
        });
    };

    const addMoney = (event: React.FormEvent, goalId: number) => {
        event.preventDefault();
        if (contributionSubmittingRef.current) return;

        const amount = Number(contributionData.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
            const message = 'Please enter a valid amount greater than zero.';
            setContributionAmountError(message);
            return;
        }

        setContributionAmountError(null);
        contributionSubmittingRef.current = true;

        postContribution(`/savings-goals/${goalId}/contributions`, {
            preserveScroll: true,
            onSuccess: () => {
                resetContribution();
                setAddingMoneyGoal(null);
                showActionFeedback(
                    'success',
                    'Money has been added to your savings goal.',
                );
            },
            onHttpException: showRequestFailure,
            onNetworkError: showRequestFailure,
            onFinish: () => {
                contributionSubmittingRef.current = false;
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
                    <div className="rounded-xl border border-red-500 bg-red-100/95 p-5 dark:border-red-900 dark:bg-red-950/30">
                        <p className="text-sm text-muted-foreground">
                            Total Target
                        </p>
                        <h2 className="mt-2 text-2xl font-bold">
                            {formatMoney(totalTarget)}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-green-500 bg-green-100/95 p-5 dark:border-green-900 dark:bg-green-950/30">
                        <p className="text-sm text-muted-foreground">
                            Total Saved
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-green-600">
                            {formatMoney(totalSaved)}
                        </h2>
                    </div>
                </div>

                <form
                    ref={formRef}
                    noValidate
                    onSubmit={submit}
                    className={`space-y-4 rounded-xl border border-orange-300 bg-orange-50/60 p-5 transition-shadow duration-300 dark:border-orange-900 dark:bg-orange-950/25 ${editingGoal ? 'ring-2 ring-orange-400/40' : ''}`}
                >
                    <h2 className="text-lg font-semibold">
                        {editingGoal
                            ? 'Edit Savings Goal'
                            : 'Create Savings Goal'}
                    </h2>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Goal Name
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => {
                                clearGoalValidationError('title');
                                clearErrors('title');
                                setData('title', e.target.value);
                            }}
                            placeholder="e.g. New Laptop"
                            className="w-full rounded-lg border bg-background p-2"
                            required
                        />
                        {(goalValidationErrors.title || errors.title) && (
                            <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                {goalValidationErrors.title || errors.title}
                            </p>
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
                                onChange={(e) => {
                                    clearGoalValidationError('target_amount');
                                    clearErrors('target_amount');
                                    setData('target_amount', e.target.value);
                                }}
                                className="w-full rounded-lg border bg-background p-2"
                                required
                            />
                            {(goalValidationErrors.target_amount ||
                                errors.target_amount) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {goalValidationErrors.target_amount ||
                                        errors.target_amount}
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
                                onChange={(e) => {
                                    clearGoalValidationError('current_amount');
                                    clearErrors('current_amount');
                                    setData('current_amount', e.target.value);
                                }}
                                className="w-full rounded-lg border bg-background p-2"
                                required
                            />
                            {(goalValidationErrors.current_amount ||
                                errors.current_amount) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {goalValidationErrors.current_amount ||
                                        errors.current_amount}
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
                            onChange={(e) => {
                                clearErrors('target_date');
                                setData('target_date', e.target.value);
                            }}
                            className="w-full rounded-lg border bg-background p-2"
                        />
                        {errors.target_date && (
                            <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                {errors.target_date}
                            </p>
                        )}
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
                            <p className="font-medium">No savings goals yet.</p>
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
                                        className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {goal.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    Target date:{' '}
                                                    {formatDate(
                                                        goal.target_date,
                                                    )}
                                                </p>
                                            </div>

                                            <span className="text-sm font-semibold">
                                                {progress.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="flex justify-between gap-2 text-sm">
                                            <span>
                                                {formatMoney(saved)} saved
                                            </span>
                                            <span className="text-muted-foreground">
                                                of {formatMoney(target)}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 text-sm">
                                            <span className="text-muted-foreground">
                                                Remaining
                                            </span>
                                            <span className="font-medium">
                                                {formatMoney(remaining)}
                                            </span>
                                        </div>

                                        {addingMoneyGoal === goal.id && (
                                            <form
                                                onSubmit={(event) =>
                                                    addMoney(event, goal.id)
                                                }
                                                noValidate
                                                className="animate-in space-y-2 rounded-lg border border-orange-200 bg-orange-100/70 p-3 duration-200 fade-in slide-in-from-top-2 dark:border-orange-900 dark:bg-orange-950/30"
                                            >
                                                <label className="block text-sm font-medium">
                                                    Amount to add
                                                </label>

                                                <div className="flex gap-2">
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={
                                                            contributionData.amount
                                                        }
                                                        onChange={(event) => {
                                                            setContributionAmountError(
                                                                null,
                                                            );
                                                            setContributionData(
                                                                'amount',
                                                                event.target
                                                                    .value,
                                                            );
                                                        }}
                                                        className="min-w-0 flex-1 rounded-lg border bg-background p-2"
                                                        placeholder="Enter amount"
                                                        required
                                                    />

                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            contributionProcessing
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg border border-green-100 bg-green-900/90 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-green-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                                    >
                                                        {contributionProcessing && (
                                                            <LoaderCircle className="size-4 animate-spin" />
                                                        )}
                                                        {contributionProcessing
                                                            ? 'Saving…'
                                                            : 'Save'}
                                                    </button>
                                                </div>

                                                {(contributionAmountError ||
                                                    contributionErrors.amount) && (
                                                    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                                        {contributionAmountError ||
                                                            contributionErrors.amount}
                                                    </p>
                                                )}
                                            </form>
                                        )}

                                        <details className="rounded-lg border border-orange-200 bg-orange-100/70 p-3 dark:border-orange-900 dark:bg-orange-950/30">
                                            <summary className="cursor-pointer text-sm font-medium">
                                                Contribution history (
                                                {goal.contributions?.length ??
                                                    0}
                                                )
                                            </summary>

                                            {!goal.contributions?.length ? (
                                                <p className="mt-3 text-sm text-muted-foreground">
                                                    No contributions recorded
                                                    yet.
                                                </p>
                                            ) : (
                                                <ul className="mt-3 divide-y">
                                                    {goal.contributions.map(
                                                        (contribution) => (
                                                            <li
                                                                key={
                                                                    contribution.id
                                                                }
                                                                className="flex justify-between gap-3 py-2 text-sm"
                                                            >
                                                                <span>
                                                                    {contribution.note ||
                                                                        'Contribution'}
                                                                    <span className="ml-2 text-muted-foreground">
                                                                        {formatDate(
                                                                            contribution.contribution_date,
                                                                        )}
                                                                    </span>
                                                                </span>

                                                                <span className="shrink-0 font-medium">
                                                                    {formatMoney(
                                                                        Number(
                                                                            contribution.amount,
                                                                        ),
                                                                    )}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </details>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                disabled={
                                                    contributionProcessing
                                                }
                                                onClick={() => {
                                                    resetContribution();
                                                    setContributionAmountError(
                                                        null,
                                                    );
                                                    setAddingMoneyGoal(
                                                        addingMoneyGoal ===
                                                            goal.id
                                                            ? null
                                                            : goal.id,
                                                    );
                                                }}
                                                className="rounded-lg border border-green-100 bg-green-900/90 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-green-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                            >
                                                {addingMoneyGoal === goal.id
                                                    ? 'Cancel Add Money'
                                                    : 'Add Money'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => startEdit(goal)}
                                                className="rounded-lg border border-orange-100 bg-orange-600/80 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-orange-700 active:scale-[0.98]"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteGoalId(goal.id)
                                                }
                                                className="rounded-lg border border-red-100 bg-red-700/95 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-red-800 active:scale-[0.98]"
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
            <ConfirmDeleteDialog
                open={deleteGoalId !== null}
                onOpenChange={(open) => !open && setDeleteGoalId(null)}
                title="Delete this savings goal?"
                description="This goal and its contribution history will be permanently removed. This action cannot be undone."
                processing={deleting}
                onConfirm={deleteGoal}
            />
        </>
    );
}
