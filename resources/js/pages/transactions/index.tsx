import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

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

export default function Transactions({
    transactions,
    categories,
}: PageProps) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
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

        if (editingId) {
            put(`/transactions/${editingId}`, {
                onSuccess: () => {
                    reset();
                    setEditingId(null);
                },
            });
        } else {
            post('/transactions', {
                onSuccess: () => reset(),
            });
        }
    }

    function editTransaction(transaction: Transaction) {
        setEditingId(transaction.id);
        setData({
            category_id: transaction.category_id?.toString() ?? '',
            type: transaction.type,
            amount: transaction.amount,
            description: transaction.description ?? '',
            transaction_date: transaction.transaction_date.slice(0, 10),
        });
    }

    function deleteTransaction(id: number) {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            router.delete(`/transactions/${id}`);
        }
    }

    function cancelEdit() {
        reset();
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
                    onSubmit={submit}
                    className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25"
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
                                    setData('type', e.target.value as 'income' | 'expense');
                                    setData('category_id', '');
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
                                onChange={(e) => setData('category_id', e.target.value)}
                                required
                            >
                                <option value="">Select category</option>
                                {filteredCategories.map((category) => (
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
                                Amount (₱)
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                className="w-full rounded-md border border-input bg-background p-2"
                                placeholder="Enter amount"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                required
                            />
                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.amount}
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
                                onChange={(e) => setData('transaction_date', e.target.value)}
                                required
                            />
                            {errors.transaction_date && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.transaction_date}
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
                            onChange={(e) => setData('description', e.target.value)}
                        />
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
                                  ? 'Update Transaction'
                                  : 'Add Transaction'}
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

                <div className="overflow-hidden rounded-xl border border-orange-200 bg-orange-50/60 dark:border-orange-900 dark:bg-orange-950/25">
                    <div className="flex items-center justify-between border-b border-orange-200 p-5 dark:border-orange-900">
                        <h2 className="font-semibold">Transaction History</h2>
                        <span className="text-sm text-muted-foreground">
                            {transactions.total} records
                        </span>
                    </div>

                    {transactions.data.length === 0 ? (
                        <p className="p-8 text-center text-sm text-muted-foreground">
                            No transactions yet. Add your first transaction above.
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
                                            <td className="whitespace-nowrap p-4">
                                                {transaction.transaction_date.slice(0, 10)}
                                            </td>
                                            <td className="p-4">
                                                {transaction.description || '—'}
                                            </td>
                                            <td className="p-4">
                                                {transaction.category?.name || 'Uncategorized'}
                                            </td>
                                            <td className="p-4 capitalize">
                                                <span
                                                    className={
                                                        transaction.type === 'income'
                                                            ? 'text-green-600'
                                                            : 'text-red-500'
                                                    }
                                                >
                                                    {transaction.type}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap p-4 font-medium">
                                                ₱{Number(transaction.amount).toLocaleString('en-PH', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </td>
                                            <td className="whitespace-nowrap p-4">
                                                <button
                                                    type="button"
                                                    onClick={() => editTransaction(transaction)}
                                                    className="mr-3 text-primary hover:underline"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteTransaction(transaction.id)}
                                                    className="text-red-500 hover:underline"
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
                                onClick={() => link.url && router.visit(link.url)}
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
        </>
    );
}
