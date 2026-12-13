import { Head } from '@inertiajs/react';
import { useState } from 'react';

type InflationItem = {
    year: number;
    inflation: number;
};

type PageProps = {
    inflationData: InflationItem[];
    latestInflation: InflationItem | null;
    hasData: boolean;
};

export default function EconomicInsights({
    inflationData,
    latestInflation,
    hasData,
}: PageProps) {
    const [amount, setAmount] = useState('1000');

    const latestRate = latestInflation?.inflation ?? null;

    const estimatedFutureValue =
        latestRate !== null && Number(amount) >= 0
            ? Number(amount) * (1 + latestRate / 100)
            : null;

    const recentData = [...inflationData]
        .sort((a, b) => a.year - b.year)
        .slice(-10);

    const maxRate = Math.max(
        ...recentData.map((item) => Math.max(item.inflation, 0)),
        1,
    );

    const barColors = [
        '#FEF3C7',
        '#FDE68A',
        '#FCD34D',
        '#FBBF24',
        '#F59E0B',
        '#FDBA74',
        '#FB923C',
        '#F97316',
        '#EA580C',
        '#C2410C',
    ];

    const formatCurrency = (value: number) =>
        '\u20B1' + value.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    return (
        <>
            <Head title="Economic Insights" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Economic Insights
                    </h1>
                    <p className="text-muted-foreground">
                        Understand Philippine inflation and how changing
                        prices affect your purchasing power.
                    </p>
                </div>

                {!hasData || latestRate === null ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/30">
                        <h2 className="font-semibold">
                            Inflation data unavailable
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            We couldn't retrieve Philippine inflation data
                            right now. Please try again later.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-xl border border-orange-200 bg-orange-100/95 p-5 dark:border-yellow-900 dark:bg-yellow-950/30">
                                <p className="text-sm text-muted-foreground">
                                    Latest Annual Inflation Rate
                                </p>
                                <h2 className="mt-2 text-3xl font-bold">
                                    {latestRate.toFixed(2)}%
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Philippines - {latestInflation?.year}
                                </p>
                            </div>

                            <div className="rounded-xl border border-blue-200 bg-blue-100/70 p-5 dark:border-blue-900 dark:bg-blue-950/30">
                                <p className="text-sm text-muted-foreground">
                                    Data Source
                                </p>
                                <h2 className="mt-2 text-xl font-bold">
                                    World Bank
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Consumer price inflation (annual %)
                                </p>
                            </div>
                        </div>

                        <section className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25">
                            <h2 className="text-lg font-semibold">
                                1. The Value of Money
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                Inflation means the general prices of goods
                                and services increase over time. When prices
                                rise, the same amount of money may buy fewer
                                goods and services.
                            </p>
                            <p className="text-sm leading-6">
                                For example, if the annual inflation rate is{' '}
                                <strong>{latestRate.toFixed(2)}%</strong>,
                                prices on average increased by that rate
                                compared with the previous year.
                            </p>
                        </section>

                        <section className="space-y-4 rounded-xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-900 dark:bg-amber-950/25">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    2. The Changing Economy
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Philippine annual consumer price inflation
                                    over the latest available years.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {recentData.map((item, index) => (
                                    <div
                                        key={item.year}
                                        className="grid grid-cols-[50px_1fr_65px] items-center gap-3"
                                    >
                                        <span className="text-sm">
                                            {item.year}
                                        </span>

                                        <div className="h-4 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${Math.max(
                                                        (item.inflation / maxRate) * 100,
                                                        0,
                                                    )}%`,
                                                    backgroundColor: barColors[index % barColors.length],
                                                }}
                                            />
                                        </div>

                                        <span className="text-right text-sm font-medium">
                                            {item.inflation.toFixed(2)}%
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <p className="text-xs text-muted-foreground">
                                Source: World Bank, FP.CPI.TOTL.ZG.
                                Historical values may be revised.
                            </p>
                        </section>

                        <section className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/25">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    3. Your Money Through Time
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Explore an illustrative one-year price
                                    increase using the latest inflation rate.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="amount"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Enter an amount (PHP)
                                </label>

                                <input
                                    id="amount"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={amount}
                                    onChange={(event) =>
                                        setAmount(event.target.value)
                                    }
                                    className="w-full rounded-lg border bg-background p-3"
                                />
                            </div>

                            {estimatedFutureValue !== null &&
                                Number(amount) >= 0 &&
                                amount !== '' && (
                                    <div className="rounded-lg bg-blue-100/70 p-4 dark:bg-blue-900/30">
                                        <p className="text-sm text-muted-foreground">
                                            Illustrative equivalent after one
                                            year of inflation
                                        </p>
                                        <p className="mt-2 text-2xl font-bold">
                                            {formatCurrency(
                                                estimatedFutureValue,
                                            )}
                                        </p>
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            This estimates the amount needed
                                            to buy something that costs{' '}
                                            {formatCurrency(Number(amount))}{' '}
                                            today, assuming the same inflation
                                            rate continues for one year.
                                        </p>
                                    </div>
                                )}
                        </section>

                        <div className="rounded-xl border border-yellow-300 bg-yellow-100/70 p-5 dark:border-yellow-900 dark:bg-yellow-950/30">
                            <h2 className="font-semibold">
                                Important Note
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                These figures represent national consumer
                                price inflation, not the exact price changes
                                experienced by every household. Actual
                                household expenses depend on individual
                                spending habits, location, and the goods
                                purchased.
                            </p>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
