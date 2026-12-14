import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    ArrowRight,
    ChartNoAxesCombined,
    History,
    PiggyBank,
    Wallet,
    WalletCards,
} from 'lucide-react';
import { dashboard, login } from '@/routes';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />
            <main className="flex h-dvh items-center justify-center overflow-hidden bg-[#fffaf5] px-5 py-5 text-[#241b16] sm:px-10 lg:px-12 dark:bg-background dark:text-foreground">
                <section className="mx-auto w-full max-w-5xl animate-in rounded-2xl border border-t-4 border-orange-200 border-t-orange-500 bg-white shadow-sm duration-700 fade-in slide-in-from-bottom-3 motion-reduce:animate-none dark:border-border dark:border-t-orange-500 dark:bg-card">
                    <div className="mx-auto w-full max-w-4xl px-8 py-8 sm:px-16 sm:py-12 lg:px-20 lg:py-14">
                        <div className="mb-5 inline-flex items-center gap-2.5 sm:mb-7">
                            <span className="flex size-9 items-center justify-center rounded-lg bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                                <WalletCards
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="font-semibold tracking-tight">
                                BudgetWise
                            </span>
                        </div>

                        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
                            Your Money, Your Goals,{' '}
                            <span
                                className="text-orange-600 dark:text-orange-400"
                                style={{ color: '#ea580c' }}
                            >
                                Your Future.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-3xl text-sm leading-5 text-[#6e625b] sm:mt-5 sm:text-lg sm:leading-8 dark:text-muted-foreground">
                            Track spending, plan budgets, monitor savings
                            contributions, and use clear financial insights to
                            make confident decisions.
                        </p>

                        <ul className="mt-4 grid gap-2 sm:mt-5 sm:grid-cols-2 sm:gap-3">
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 dark:border-orange-950 dark:bg-orange-950/20">
                                <ArrowLeftRight
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 dark:text-orange-400"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-4 sm:text-[15px] sm:leading-5">
                                    <span className="font-semibold">
                                        Income and Expense Tracking
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        — Easily record and monitor your daily
                                        financial transactions.
                                    </span>
                                </p>
                            </li>
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 dark:border-orange-950 dark:bg-orange-950/20">
                                <Wallet
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 dark:text-orange-400"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-4 sm:text-[15px] sm:leading-5">
                                    <span className="font-semibold">
                                        Budget Management
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        — Set budgets and keep track of your
                                        spending.
                                    </span>
                                </p>
                            </li>
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 dark:border-orange-950 dark:bg-orange-950/20">
                                <PiggyBank
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 dark:text-orange-400"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-4 sm:text-[15px] sm:leading-5">
                                    <span className="font-semibold">
                                        Savings Contributions
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        — Monitor your savings progress and
                                        financial contributions.
                                    </span>
                                </p>
                            </li>
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 dark:border-orange-950 dark:bg-orange-950/20">
                                <History
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 dark:text-orange-400"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-4 sm:text-[15px] sm:leading-5">
                                    <span className="font-semibold">
                                        Transaction History
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        — Review your past financial activities
                                        in one organized place.
                                    </span>
                                </p>
                            </li>
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 sm:col-span-2 dark:border-orange-950 dark:bg-orange-950/20">
                                <ChartNoAxesCombined
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 dark:text-orange-400"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-4 sm:text-[15px] sm:leading-5">
                                    <span className="font-semibold">
                                        Financial Insights
                                    </span>
                                    <span className="text-muted-foreground">
                                        {' '}
                                        — Understand your spending habits and
                                        make better financial decisions.
                                    </span>
                                </p>
                            </li>
                        </ul>

                        <div className="mt-4 flex flex-wrap justify-start gap-3 sm:mt-7">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 active:scale-[0.98]"
                                    style={{
                                        backgroundColor: '#ea580c',
                                        color: '#ffffff',
                                    }}
                                >
                                    Go to Dashboard{' '}
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={register()}
                                        className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 active:scale-[0.98]"
                                        style={{
                                            backgroundColor: '#ea580c',
                                            color: '#ffffff',
                                        }}
                                    >
                                        Get Started{' '}
                                        <ArrowRight
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                    <Link
                                        href={login()}
                                        className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 active:scale-[0.98]"
                                        style={{
                                            backgroundColor: '#c2410c',
                                            color: '#ffffff',
                                        }}
                                    >
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
