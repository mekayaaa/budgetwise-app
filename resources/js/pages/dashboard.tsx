import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import {
    ArrowDownRight,
    ArrowUpRight,
    Wallet,
    TrendingUp,
    TrendingDown,
    PiggyBank,
    Target,
    Receipt,
} from 'lucide-react';

type Summary = {
    totalIncome: number;
    totalExpenses: number;
    balance: number;
};

type MonthlyItem = {
    month: string;
    income: number;
    expenses: number;
};

type Budget = {
    id: number;
    category: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
};

type Transaction = {
    id: number;
    type: 'income' | 'expense';
    amount: number | string;
    description: string | null;
    transaction_date: string;
    category: { name: string } | null;
};

type SavingsGoal = {
    id: number;
    title: string;
    target_amount: number;
    current_amount: number;
    percentage: number;
    target_date: string | null;
};

type PageProps = {
    summary: Summary;
    monthlyOverview: MonthlyItem[];
    budgets: Budget[];
    recentTransactions: Transaction[];
    savingsGoals: SavingsGoal[];
};

const currency = (value: number) =>
    `₱${value.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function Dashboard({
    summary,
    monthlyOverview,
    budgets,
    recentTransactions,
    savingsGoals,
}: PageProps) {
    const maxMonthlyValue = Math.max(
        ...monthlyOverview.flatMap((item) => [item.income, item.expenses]),
        1,
    );

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Welcome */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Welcome to BudgetWise
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Here's an overview of your personal finances.
                    </p>
                </div>

                {/* Quick Actions */}
                <section className="rounded-xl border bg-card p-5">
                    <h2 className="mb-4 text-lg font-semibold">
                        Quick Actions
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <a
                            href="/transactions"
                            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-green-700"
                        >
                            <ArrowUpRight className="size-4" />
                            Add Income
                        </a>

                        <a
                            href="/transactions"
                            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-700"
                        >
                            <ArrowDownRight className="size-4" />
                            Add Expense
                        </a>

                        <a
                            href="/budgets"
                            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                        >
                            <Wallet className="size-4" />
                            Create Budget
                        </a>

                        <a
                            href="/savings-goals"
                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-600"
                        >
                            <PiggyBank className="size-4" />
                            Add Savings Goal
                        </a>
                    </div>
                </section>

                {/* Financial Summary */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Balance
                            </p>
                            <Wallet className="size-5 text-primary" />
                        </div>

                        <h2 className="mt-3 text-2xl font-bold">
                            {currency(summary.balance)}
                        </h2>

                        <p className="mt-2 text-xs text-muted-foreground">
                            Total income minus total expenses
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Income
                            </p>
                            <TrendingUp className="size-5 text-green-500" />
                        </div>

                        <h2 className="mt-3 text-2xl font-bold text-green-500">
                            {currency(summary.totalIncome)}
                        </h2>

                        <p className="mt-2 text-xs text-muted-foreground">
                            All recorded income
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Total Expenses
                            </p>
                            <TrendingDown className="size-5 text-red-500" />
                        </div>

                        <h2 className="mt-3 text-2xl font-bold text-red-500">
                            {currency(summary.totalExpenses)}
                        </h2>

                        <p className="mt-2 text-xs text-muted-foreground">
                            All recorded expenses
                        </p>
                    </div>
                </div>

                {/* Monthly Overview */}
                <section className="rounded-xl border bg-card p-5">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold">
                            Monthly Overview
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Income and expenses over the last six months.
                        </p>
                    </div>

                    <div className="flex h-56 items-end justify-around gap-3">
                        {monthlyOverview.map((item) => (
                            <div
                                key={item.month}
                                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                            >
                                <div className="flex h-full w-full items-end justify-center gap-1">
                                    <div
                                        title={`Income: ${currency(item.income)}`}
                                        className="w-1/3 max-w-8 rounded-t-md bg-green-500"
                                        style={{
                                            height: `${Math.max(
                                                (item.income /
                                                    maxMonthlyValue) *
                                                    100,
                                                item.income > 0 ? 3 : 0,
                                            )}%`,
                                        }}
                                    />

                                    <div
                                        title={`Expenses: ${currency(item.expenses)}`}
                                        className="w-1/3 max-w-8 rounded-t-md bg-red-500"
                                        style={{
                                            height: `${Math.max(
                                                (item.expenses /
                                                    maxMonthlyValue) *
                                                    100,
                                                item.expenses > 0 ? 3 : 0,
                                            )}%`,
                                        }}
                                    />
                                </div>

                                <span className="text-xs text-muted-foreground">
                                    {item.month}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 flex flex-wrap justify-center gap-5 text-xs">
                        <span className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-green-500" />
                            Income
                        </span>

                        <span className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-red-500" />
                            Expenses
                        </span>
                    </div>
                </section>

                {/* Recent Transactions and Budgets */}
                <div className="grid gap-6 xl:grid-cols-2">
                    {/* Recent Transactions */}
                    <section className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-5 text-primary" />
                                <h2 className="text-lg font-semibold">
                                    Recent Transactions
                                </h2>
                            </div>

                            <a
                                href="/transactions"
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                View All →
                            </a>
                        </div>

                        {recentTransactions.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No transactions recorded yet.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {recentTransactions.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {transaction.description ||
                                                    transaction.category
                                                        ?.name ||
                                                    'Transaction'}
                                            </p>

                                            <p className="text-xs text-muted-foreground">
                                                {transaction.category?.name ||
                                                    'Uncategorized'}{' '}
                                                ·{' '}
                                                {new Date(
                                                    transaction.transaction_date,
                                                ).toLocaleDateString('en-PH', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    timeZone: 'UTC',
                                                })}
                                            </p>
                                        </div>

                                        <p
                                            className={`shrink-0 text-sm font-semibold ${
                                                transaction.type === 'income'
                                                    ? 'text-green-500'
                                                    : 'text-red-500'
                                            }`}
                                        >
                                            {transaction.type === 'income'
                                                ? '+'
                                                : '-'}
                                            {currency(
                                                Number(transaction.amount),
                                            )}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Budget Overview */}
                    <section className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Target className="size-5 text-primary" />
                            <h2 className="text-lg font-semibold">
                                Budget Overview
                            </h2>
                        </div>

                        {budgets.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No budgets created for this month yet.
                            </p>
                        ) : (
                            <div className="space-y-5">
                                {budgets.map((budget) => (
                                    <div key={budget.id}>
                                        <div className="mb-2 flex justify-between gap-3 text-sm">
                                            <span className="font-medium">
                                                {budget.category}
                                            </span>

                                            <span className="text-muted-foreground">
                                                {currency(budget.spent)} /{' '}
                                                {currency(budget.amount)}
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={`h-full rounded-full ${
                                                    budget.percentage >= 100
                                                        ? 'bg-red-500'
                                                        : budget.percentage >=
                                                            80
                                                          ? 'bg-yellow-500'
                                                          : 'bg-primary'
                                                }`}
                                                style={{
                                                    width: `${budget.percentage}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-xs text-muted-foreground">
                                                {currency(budget.remaining)}{' '}
                                                remaining
                                            </p>

                                            {budget.percentage >= 100 ? (
                                                <span className="rounded-full bg-red-500/10 px-2 py-1 text-xs font-medium text-red-500">
                                                    Budget exceeded
                                                </span>
                                            ) : budget.percentage >= 80 ? (
                                                <span className="rounded-full bg-yellow-500/10 px-2 py-1 text-xs font-medium text-yellow-600">
                                                    Approaching limit
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-600">
                                                    On track
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {/* Savings Goals */}
                <section className="rounded-xl border bg-card p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <PiggyBank className="size-5 text-primary" />
                        <h2 className="text-lg font-semibold">Savings Goals</h2>
                    </div>

                    {savingsGoals.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            No savings goals created yet.
                        </p>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {savingsGoals.map((goal) => (
                                <div
                                    key={goal.id}
                                    className="rounded-lg border p-4"
                                >
                                    <h3 className="font-medium">
                                        {goal.title}
                                    </h3>

                                    <div className="mt-3 flex justify-between text-sm">
                                        <span>
                                            {currency(goal.current_amount)}
                                        </span>

                                        <span className="text-muted-foreground">
                                            {currency(goal.target_amount)}
                                        </span>
                                    </div>

                                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${goal.percentage}%`,
                                            }}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {goal.percentage.toFixed(1)}% completed
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
