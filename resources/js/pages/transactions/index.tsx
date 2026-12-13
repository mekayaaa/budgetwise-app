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

type Transaction = {
    id: number;
    category_id: number | null;
    type: 'income' | 'expense';
    amount: string;
    description: string | null;
    transaction_date: string;
    category: Category | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PageProps = {
    transactions: {
        data: Transaction[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    categories: Category[];
};

export default function Transactions({ transactions, categories }: PageProps) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [validationErrors, setValidationErrors] = useState<
        Partial<Record<'category_id' | 'amount' | 'transaction_date', string>>
    >({});
    const formRef = useRef<HTMLFormElement>(null);
    const submittingRef = useRef(false);
    const deletingRef = useRef(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            category_id: '',
            type: 'expense',
            amount: '',
            description: '',
            transaction_date: new Date().toISOString().slice(0, 10),
        });

    const filteredCategories = categories.filter(
        (category) => category.type === data.type,
    );

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (submittingRef.current) return;

        const amount = Number(data.amount);
        const nextErrors: typeof validationErrors = {};
        if (!data.category_id)
            nextErrors.category_id = 'Please choose a category.';
        if (!data.transaction_date)
            nextErrors.transaction_date = 'Please choose a transaction date.';
        if (!Number.isFinite(amount) || amount <= 0) {
            nextErrors.amount = 'Enter a valid amount greater than zero.';
        }
        setValidationErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }
        submittingRef.current = true;

        if (editingId) {
            put(`/transactions/${editingId}`, {
                onSuccess: () => {
                    reset();
                    setEditingId(null);
                    showActionFeedback(
                        'success',
                        'Transaction updated successfully.',
                    );
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        } else {
            post('/transactions', {
                onSuccess: () => {
                    reset();
                    showActionFeedback(
                        'success',
                        'Transaction added successfully.',
                    );
                },
                onHttpException: showRequestFailure,
                onNetworkError: showRequestFailure,
                onFinish: () => {
                    submittingRef.current = false;
                },
            });
        }
    }

    function editTransaction(transaction: Transaction) {
        setEditingId(transaction.id);
        setValidationErrors({});
        setData({
            category_id: transaction.category_id?.toString() ?? '',
            type: transaction.type,
            amount: transaction.amount,
            description: transaction.description ?? '',
            transaction_date: transaction.transaction_date.slice(0, 10),
        });
        requestAnimationFrame(() =>
            formRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            }),
        );
    }

    function deleteTransaction() {
        if (deleteId === null || deletingRef.current) return;
        deletingRef.current = true;

        router.delete(`/transactions/${deleteId}`, {
            onStart: () => setDeleting(true),
            onSuccess: () =>
                showActionFeedback(
                    'success',
                    'Transaction deleted successfully.',
                ),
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

    return (
        <>
            <Head title="Transactions" />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold">Transactions</h1>
                    <p className="text-sm text-muted-foreground">
                        Track and manage your income and expenses.
                    </p>
                </div>

                <form
                    ref={formRef}
                    onSubmit={submit}
                    noValidate
                    className={`space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 transition-shadow duration-300 dark:border-orange-900 dark:bg-orange-950/25 ${editingId ? 'ring-2 ring-orange-400/40' : ''}`}
                >
                    <h2 className="text-lg font-semibold">
                        {editingId ? 'Edit Transaction' : 'Add Transaction'}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Transaction Type
                            </label>
                            <select
                                className="w-full rounded-md border border-input bg-background p-2"
                                value={data.type}
                                onChange={(e) => {
                                    setData(
                                        'type',
                                        e.target.value as 'income' | 'expense',
                                    );
                                    setData('category_id', '');
                                    setValidationErrors((current) => ({
                                        ...current,
                                        category_id: undefined,
                                    }));
                                    clearErrors('category_id');
                                }}
                            >
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Category
                            </label>
                            <select
                                className="w-full rounded-md border border-input bg-background p-2"
                                value={data.category_id}
                                onChange={(e) => {
                                    setValidationErrors((current) => ({
                                        ...current,
                                        category_id: undefined,
                                    }));
                                    clearErrors('category_id');
                                    setData('category_id', e.target.value);
                                }}
                                required
                            >
                                <option value="">Select category</option>
                                {filteredCategories.map((category) => (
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
                                Amount (₱)
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                className="w-full rounded-md border border-input bg-background p-2"
                                placeholder="Enter amount"
                                value={data.amount}
                                onChange={(e) => {
                                    setValidationErrors((current) => ({
                                        ...current,
                                        amount: undefined,
                                    }));
                                    clearErrors('amount');
                                    setData('amount', e.target.value);
                                }}
                                required
                            />
                            {(validationErrors.amount || errors.amount) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {validationErrors.amount || errors.amount}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Date
                            </label>
                            <input
                                type="date"
                                className="w-full rounded-md border border-input bg-background p-2"
                                value={data.transaction_date}
                                onChange={(e) => {
                                    setValidationErrors((current) => ({
                                        ...current,
                                        transaction_date: undefined,
                                    }));
                                    clearErrors('transaction_date');
                                    setData('transaction_date', e.target.value);
                                }}
                                required
                            />
                            {(validationErrors.transaction_date ||
                                errors.transaction_date) && (
                                <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                    {validationErrors.transaction_date ||
                                        errors.transaction_date}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Description
                        </label>
                        <input
                            type="text"
                            maxLength={255}
                            className="w-full rounded-md border border-input bg-background p-2"
                            placeholder="What was this transaction for?"
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                        />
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
                                ? 'Saving…'
                                : editingId
                                  ? 'Update Transaction'
                                  : 'Add Transaction'}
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

                <div className="overflow-hidden rounded-xl border border-orange-200 bg-orange-50/60 dark:border-orange-900 dark:bg-orange-950/25">
                    <div className="flex items-center justify-between border-b border-orange-200 p-5 dark:border-orange-900">
                        <h2 className="font-semibold">Transaction History</h2>
                        <span className="text-sm text-muted-foreground">
                            {transactions.total} records
                        </span>
                    </div>

                    {transactions.data.length === 0 ? (
                        <p className="p-8 text-center text-sm text-muted-foreground">
                            No transactions yet. Add your first transaction
                            above.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-orange-100/70 dark:bg-orange-900/30">
                                    <tr>
                                        <th className="p-4">Date</th>
                                        <th className="p-4">Description</th>
                                        <th className="p-4">Category</th>
                                        <th className="p-4">Type</th>
                                        <th className="p-4">Amount</th>
                                        <th className="p-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.data.map((transaction) => (
                                        <tr
                                            key={transaction.id}
                                            className="border-t border-border"
                                        >
                                            <td className="p-4 whitespace-nowrap">
                                                {transaction.transaction_date.slice(
                                                    0,
                                                    10,
                                                )}
                                            </td>
                                            <td className="p-4">
                                                {transaction.description || '—'}
                                            </td>
                                            <td className="p-4">
                                                {transaction.category?.name ||
                                                    'Uncategorized'}
                                            </td>
                                            <td className="p-4 capitalize">
                                                <span
                                                    className={
                                                        transaction.type ===
                                                        'income'
                                                            ? 'text-green-600'
                                                            : 'text-red-500'
                                                    }
                                                >
                                                    {transaction.type}
                                                </span>
                                            </td>
                                            <td className="p-4 font-medium whitespace-nowrap">
                                                ₱
                                                {Number(
                                                    transaction.amount,
                                                ).toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </td>
                                            <td className="p-4 whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        editTransaction(
                                                            transaction,
                                                        )
                                                    }
                                                    className="mr-3 rounded px-2 py-1 text-primary transition-all duration-150 hover:scale-[1.03] hover:bg-primary/10 active:scale-[0.97]"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeleteId(
                                                            transaction.id,
                                                        )
                                                    }
                                                    className="rounded px-2 py-1 text-red-600 transition-all duration-150 hover:scale-[1.03] hover:bg-red-500/10 active:scale-[0.97]"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-2 border-t border-border p-4">
                        {transactions.links.map((link, index) => (
                            <button
                                key={index}
                                type="button"
                                disabled={!link.url}
                                onClick={() =>
                                    link.url && router.visit(link.url)
                                }
                                className={`rounded-md border px-3 py-1 text-sm ${
                                    link.active
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border'
                                } disabled:opacity-40`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            </div>
            <ConfirmDeleteDialog
                open={deleteId !== null}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete this transaction?"
                description="This transaction will be permanently removed. This action cannot be undone."
                processing={deleting}
                onConfirm={deleteTransaction}
            />
        </>
    );
}
