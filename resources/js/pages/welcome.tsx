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
            <main className="flex h-dvh items-center justify-center overflow-hidden bg-[#fffaf5] px-4 py-3 text-[#241b16] max-sm:px-2 sm:px-8 lg:px-10 dark:bg-background dark:text-foreground [@media(max-height:800px)]:px-3 [@media(max-height:800px)]:py-2">
                <section className="mx-auto w-full max-w-6xl animate-in rounded-2xl border border-t-4 border-orange-200 border-t-orange-500 bg-white shadow-sm duration-700 fade-in slide-in-from-bottom-3 motion-reduce:animate-none dark:border-border dark:border-t-orange-500 dark:bg-card">
                    <div className="mx-auto w-full max-w-5xl px-6 py-6 max-sm:px-4 max-sm:py-4 sm:px-12 sm:py-9 lg:px-16 lg:py-10 [@media(max-height:800px)]:px-5 [@media(max-height:800px)]:py-10 [@media(max-width:640px)_and_(max-height:800px)]:px-4 [@media(max-width:640px)_and_(max-height:800px)]:py-2">
                        <div className="mb-4 inline-flex items-center gap-2.5 max-sm:mb-3 sm:mb-5 [@media(max-height:800px)]:mb-2">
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

                        <h1 className="text-3xl leading-tight font-bold tracking-tight max-sm:text-3xl max-sm:leading-[1.08] sm:text-5xl lg:text-6xl [@media(max-height:800px)]:text-[2.5rem] [@media(max-height:800px)]:leading-[1.05] [@media(max-width:640px)_and_(max-height:800px)]:text-[1.75rem]">
                            Your Money, Your Goals,{' '}
                            <span
                                className="text-orange-600 dark:text-orange-400"
                                style={{ color: '#ea580c' }}
                            >
                                Your Future.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-3xl text-sm leading-5 text-[#6e625b] max-sm:mt-2 max-sm:text-[13px] max-sm:leading-[18px] sm:mt-4 sm:text-lg sm:leading-8 dark:text-muted-foreground [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:text-sm [@media(max-height:800px)]:leading-5 [@media(max-width:640px)_and_(max-height:800px)]:text-[12px] [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
                            Track spending, plan budgets, monitor savings
                            contributions, and use clear financial insights to
                            make confident decisions.
                        </p>

                        <ul className="mt-3 grid gap-2 max-sm:mt-2 max-sm:gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-3 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:gap-1.5">
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 max-[640px]:p-1.5 max-sm:gap-2 max-sm:p-2 dark:border-orange-950 dark:bg-orange-950/20 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
                                <ArrowLeftRight
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 max-sm:size-4 dark:text-orange-400 [@media(max-height:800px)]:size-[18px] [@media(max-width:640px)_and_(max-height:800px)]:size-4"
                                    aria-hidden="true"
                                />
                                <p className="text-[13px] leading-[17px] max-sm:text-xs max-sm:leading-4 sm:text-[15px] sm:leading-5 [@media(max-height:800px)]:text-[13px] [@media(max-height:800px)]:leading-[17px] [@media(max-width:640px)_and_(max-height:800px)]:text-xs [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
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
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 max-[640px]:p-1.5 max-sm:gap-2 max-sm:p-2 dark:border-orange-950 dark:bg-orange-950/20 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
                                <Wallet
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 max-sm:size-4 dark:text-orange-400 [@media(max-height:800px)]:size-[18px] [@media(max-width:640px)_and_(max-height:800px)]:size-4"
                                    aria-hidden="true"
                                />
                                <p className="text-[13px] leading-[17px] max-sm:text-xs max-sm:leading-4 sm:text-[15px] sm:leading-5 [@media(max-height:800px)]:text-[13px] [@media(max-height:800px)]:leading-[17px] [@media(max-width:640px)_and_(max-height:800px)]:text-xs [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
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
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 max-[640px]:p-1.5 max-sm:gap-2 max-sm:p-2 dark:border-orange-950 dark:bg-orange-950/20 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
                                <PiggyBank
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 max-sm:size-4 dark:text-orange-400 [@media(max-height:800px)]:size-[18px] [@media(max-width:640px)_and_(max-height:800px)]:size-4"
                                    aria-hidden="true"
                                />
                                <p className="text-[13px] leading-[17px] max-sm:text-xs max-sm:leading-4 sm:text-[15px] sm:leading-5 [@media(max-height:800px)]:text-[13px] [@media(max-height:800px)]:leading-[17px] [@media(max-width:640px)_and_(max-height:800px)]:text-xs [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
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
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 max-[640px]:p-1.5 max-sm:gap-2 max-sm:p-2 dark:border-orange-950 dark:bg-orange-950/20 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
                                <History
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 max-sm:size-4 dark:text-orange-400 [@media(max-height:800px)]:size-[18px] [@media(max-width:640px)_and_(max-height:800px)]:size-4"
                                    aria-hidden="true"
                                />
                                <p className="text-[13px] leading-[17px] max-sm:text-xs max-sm:leading-4 sm:text-[15px] sm:leading-5 [@media(max-height:800px)]:text-[13px] [@media(max-height:800px)]:leading-[17px] [@media(max-width:640px)_and_(max-height:800px)]:text-xs [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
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
                            <li className="flex items-start gap-2.5 rounded-lg border border-orange-100 bg-orange-50/60 p-2.5 max-[640px]:p-1.5 max-sm:gap-2 max-sm:p-2 sm:col-span-2 dark:border-orange-950 dark:bg-orange-950/20 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:p-2">
                                <ChartNoAxesCombined
                                    className="mt-0.5 size-5 shrink-0 text-orange-600 max-sm:size-4 dark:text-orange-400 [@media(max-height:800px)]:size-[18px] [@media(max-width:640px)_and_(max-height:800px)]:size-4"
                                    aria-hidden="true"
                                />
                                <p className="text-[13px] leading-[17px] max-sm:text-xs max-sm:leading-4 sm:text-[15px] sm:leading-5 [@media(max-height:800px)]:text-[13px] [@media(max-height:800px)]:leading-[17px] [@media(max-width:640px)_and_(max-height:800px)]:text-xs [@media(max-width:640px)_and_(max-height:800px)]:leading-4">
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

                        <div className="mt-4 flex flex-wrap justify-start gap-3 max-sm:mt-3 max-sm:gap-2 sm:mt-6 [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:gap-2">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 active:scale-[0.98] [@media(max-height:800px)]:px-5 [@media(max-height:800px)]:py-2"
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
                                        className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 active:scale-[0.98] [@media(max-height:800px)]:px-5 [@media(max-height:800px)]:py-2"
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
                                        className="inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 active:scale-[0.98] [@media(max-height:800px)]:px-5 [@media(max-height:800px)]:py-2"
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
