import { Head, router, useForm } from '@inertiajs/react';
import { LoaderCircle, Pencil, StickyNote, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import {
    showActionFeedback,
    showFormError,
    showRequestFailure,
} from '@/components/action-feedback';
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';

type InflationItem = {
    year: number;
    inflation: number;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type History = {
    data: InflationItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

type InflationNote = {
    id: number;
    year: number;
    inflation_rate: string | null;
    note: string;
};

type PageProps = {
    latestInflation: InflationItem | null;
    hasData: boolean;
    history: History;
    availableYears: number[];
    notes: InflationNote[];
};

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

export default function EconomicInsights({
    latestInflation,
    hasData,
    history,
    availableYears,
    notes,
}: PageProps) {
    const [amount, setAmount] = useState('1000');
    const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
    const [deleteNoteId, setDeleteNoteId] = useState<number | null>(null);
    const [deletingNote, setDeletingNote] = useState(false);
    const [noteValidationErrors, setNoteValidationErrors] = useState<
        Partial<Record<'year' | 'note', string>>
    >({});
    const noteFormRef = useRef<HTMLFormElement>(null);
    const submittingNoteRef = useRef(false);
    const deletingNoteRef = useRef(false);

    const {
        data: noteData,
        setData: setNoteData,
        post,
        put,
        processing: savingNote,
        errors: noteErrors,
        reset: resetNote,
        clearErrors: clearNoteErrors,
    } = useForm({
        year: availableYears[0]?.toString() ?? '',
        note: '',
    });

    const latestRate = latestInflation?.inflation ?? null;

    const estimatedFutureValue =
        latestRate !== null && Number(amount) >= 0
            ? Number(amount) * (1 + latestRate / 100)
            : null;

    const recentData = history.data;

    const maxRate = Math.max(
        ...recentData.map((item) => Math.max(item.inflation, 0)),
        1,
    );

    function formatCurrency(value: number) {
        return (
            '\u20B1' +
            value.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })
        );
    }

    function submitNote(event: React.FormEvent) {
        event.preventDefault();

        if (submittingNoteRef.current) {
            return;
        }

        const nextErrors: typeof noteValidationErrors = {};
        const trimmedNote = noteData.note.trim();

        if (!noteData.year) {
            nextErrors.year = 'Choose a year from the World Bank data.';
        }

        if (!trimmedNote) {
            nextErrors.note = 'Write a short note before saving.';
        }

        if (trimmedNote.length > 1000) {
            nextErrors.note = 'Keep your note to 1000 characters or fewer.';
        }

        setNoteValidationErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        submittingNoteRef.current = true;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                resetNote();
                setEditingNoteId(null);
                setNoteValidationErrors({});
                showActionFeedback(
                    'success',
                    editingNoteId
                        ? 'Note updated successfully.'
                        : 'Note added successfully.',
                );
            },
            onError: showFormError,
            onHttpException: showRequestFailure,
            onNetworkError: showRequestFailure,
            onFinish: () => {
                submittingNoteRef.current = false;
            },
        };

        if (editingNoteId) {
            put(`/inflation-notes/${editingNoteId}`, options);
        } else {
            post('/inflation-notes', options);
        }
    }

    function editNote(note: InflationNote) {
        setEditingNoteId(note.id);
        setNoteValidationErrors({});
        setNoteData({
            year: note.year.toString(),
            note: note.note,
        });
        requestAnimationFrame(() =>
            noteFormRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            }),
        );
    }

    function cancelNoteEdit() {
        resetNote();
        setNoteValidationErrors({});
        setEditingNoteId(null);
    }

    function deleteNote() {
        if (deleteNoteId === null || deletingNoteRef.current) {
            return;
        }

        deletingNoteRef.current = true;
        setDeletingNote(true);

        router.delete(`/inflation-notes/${deleteNoteId}`, {
            preserveScroll: true,
            onSuccess: () =>
                showActionFeedback('success', 'Note deleted successfully.'),
            onError: showFormError,
            onHttpException: showRequestFailure,
            onNetworkError: showRequestFailure,
            onFinish: () => {
                deletingNoteRef.current = false;
                setDeletingNote(false);
                setDeleteNoteId(null);
            },
        });
    }

    return (
        <>
            <Head title="Economic Insights" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold">Economic Insights</h1>
                    <p className="text-muted-foreground">
                        Understand Philippine inflation and how changing prices
                        affect your purchasing power.
                    </p>
                </div>

                {!hasData || latestRate === null ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/30">
                        <h2 className="font-semibold">
                            Inflation data unavailable
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            We couldn't retrieve Philippine inflation data right
                            now. Please try again later.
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

                        <section className="space-y-3 rounded-xl border border-red-500 bg-red-100/90 p-5 dark:border-red-900 dark:bg-red-950/25">
                            <h2 className="text-lg font-semibold">
                                1. The Value of Money
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                Inflation means the general prices of goods and
                                services increase over time. When prices rise,
                                the same amount of money may buy fewer goods and
                                services.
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
                                    over the latest available years. Ten years
                                    are loaded per page to keep the page fast.
                                </p>
                            </div>

                            {recentData.length === 0 ? (
                                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    No data is available on this page.
                                </p>
                            ) : (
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
                                                            (item.inflation /
                                                                maxRate) *
                                                                100,
                                                            0,
                                                        )}%`,
                                                        backgroundColor:
                                                            barColors[
                                                                index %
                                                                    barColors.length
                                                            ],
                                                    }}
                                                />
                                            </div>

                                            <span className="text-right text-sm font-medium">
                                                {item.inflation.toFixed(2)}%
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-amber-200/70 pt-4 text-xs text-muted-foreground dark:border-amber-900/70">
                                <span>
                                    Source: World Bank, FP.CPI.TOTL.ZG.
                                    Historical values may be revised.
                                </span>
                                <span>
                                    Page {history.current_page} of{' '}
                                    {Math.max(history.last_page, 1)}
                                </span>
                            </div>

                            {history.last_page > 1 && (
                                <div className="flex flex-wrap gap-2">
                                    {history.links.map((link, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() =>
                                                link.url &&
                                                router.visit(link.url, {
                                                    preserveScroll: true,
                                                })
                                            }
                                            className={`rounded-md border px-3 py-1 text-sm ${
                                                link.active
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'border-border'
                                            } disabled:opacity-40`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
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
                                            This estimates the amount needed to
                                            buy something that costs{' '}
                                            {formatCurrency(Number(amount))}{' '}
                                            today, assuming the same inflation
                                            rate continues for one year.
                                        </p>
                                    </div>
                                )}
                        </section>
                    </>
                )}

                <section
                    id="inflation-notes"
                    className="space-y-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900 dark:bg-emerald-950/20"
                >
                    <div>
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <StickyNote className="size-5" aria-hidden="true" />
                            Your Notes on the Data
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Add private notes to a World Bank data year — for
                            example, how inflation affected your own budget.
                            Only you can see these notes.
                        </p>
                    </div>

                    {availableYears.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-emerald-300 p-4 text-sm text-muted-foreground dark:border-emerald-900">
                            Notes become available once the World Bank data is
                            loaded.
                        </p>
                    ) : (
                        <form
                            ref={noteFormRef}
                            onSubmit={submitNote}
                            noValidate
                            className={`space-y-4 rounded-lg border border-emerald-200 bg-background/70 p-4 transition-shadow duration-300 dark:border-emerald-900 ${
                                editingNoteId
                                    ? 'ring-2 ring-emerald-400/40'
                                    : ''
                            }`}
                        >
                            <h3 className="font-medium">
                                {editingNoteId ? 'Edit note' : 'Add a note'}
                            </h3>

                            <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                                <div>
                                    <label
                                        htmlFor="note-year"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Data year
                                    </label>
                                    <select
                                        id="note-year"
                                        className="w-full rounded-md border border-input bg-background p-2"
                                        value={noteData.year}
                                        onChange={(event) => {
                                            setNoteValidationErrors(
                                                (current) => ({
                                                    ...current,
                                                    year: undefined,
                                                }),
                                            );
                                            clearNoteErrors('year');
                                            setNoteData(
                                                'year',
                                                event.target.value,
                                            );
                                        }}
                                    >
                                        {availableYears.map((year) => (
                                            <option
                                                key={year}
                                                value={year.toString()}
                                            >
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                    {(noteValidationErrors.year ||
                                        noteErrors.year) && (
                                        <p className="mt-1 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                            {noteValidationErrors.year ||
                                                noteErrors.year}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="note-text"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Note
                                    </label>
                                    <textarea
                                        id="note-text"
                                        rows={3}
                                        maxLength={1000}
                                        className="w-full rounded-md border border-input bg-background p-2"
                                        placeholder="How did this year's inflation affect your budget?"
                                        value={noteData.note}
                                        onChange={(event) => {
                                            setNoteValidationErrors(
                                                (current) => ({
                                                    ...current,
                                                    note: undefined,
                                                }),
                                            );
                                            clearNoteErrors('note');
                                            setNoteData(
                                                'note',
                                                event.target.value,
                                            );
                                        }}
                                    />
                                    <div className="mt-1 flex items-start justify-between gap-3">
                                        {(noteValidationErrors.note ||
                                            noteErrors.note) && (
                                            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                                                {noteValidationErrors.note ||
                                                    noteErrors.note}
                                            </p>
                                        )}
                                        <span className="ml-auto text-xs text-muted-foreground">
                                            {noteData.note.length}/1000
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="submit"
                                    disabled={savingNote}
                                    className="inline-flex items-center gap-2 rounded-lg border border-green-100 bg-green-900/90 px-5 py-2 text-white transition-all duration-150 hover:scale-[1.02] hover:bg-green-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                >
                                    {savingNote && (
                                        <LoaderCircle className="size-4 animate-spin" />
                                    )}
                                    {savingNote
                                        ? 'Saving…'
                                        : editingNoteId
                                          ? 'Update Note'
                                          : 'Add Note'}
                                </button>

                                {editingNoteId && (
                                    <button
                                        type="button"
                                        onClick={cancelNoteEdit}
                                        className="rounded-md border border-border px-5 py-2 text-sm transition-all duration-150 hover:scale-[1.02] hover:bg-muted active:scale-[0.98]"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    )}

                    {notes.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No notes yet. Add one above to connect the national
                            data to your own experience.
                        </p>
                    ) : (
                        <div className="grid gap-3 md:grid-cols-2">
                            {notes.map((note) => (
                                <article
                                    key={note.id}
                                    className="rounded-lg border border-emerald-200 bg-background/80 p-4 dark:border-emerald-900"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold">
                                                {note.year}
                                            </p>
                                            {note.inflation_rate !== null && (
                                                <p className="text-xs text-muted-foreground">
                                                    CPI inflation:{' '}
                                                    {Number(
                                                        note.inflation_rate,
                                                    ).toFixed(2)}
                                                    %
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex gap-1">
                                            <button
                                                type="button"
                                                onClick={() => editNote(note)}
                                                aria-label={`Edit note for ${note.year}`}
                                                className="rounded p-2 text-primary transition-all duration-150 hover:scale-[1.05] hover:bg-primary/10 active:scale-[0.95]"
                                            >
                                                <Pencil className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteNoteId(note.id)
                                                }
                                                aria-label={`Delete note for ${note.year}`}
                                                className="rounded p-2 text-red-600 transition-all duration-150 hover:scale-[1.05] hover:bg-red-500/10 active:scale-[0.95]"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="mt-3 text-sm leading-6 whitespace-pre-line">
                                        {note.note}
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <div className="rounded-xl border border-yellow-300 bg-yellow-100/70 p-5 dark:border-yellow-900 dark:bg-yellow-950/30">
                    <h2 className="font-semibold">Important Note</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        These figures represent national consumer price
                        inflation, not the exact price changes experienced by
                        every household. Actual household expenses depend on
                        individual spending habits, location, and the goods
                        purchased.
                    </p>
                </div>
            </div>

            <ConfirmDeleteDialog
                open={deleteNoteId !== null}
                onOpenChange={(open) => !open && setDeleteNoteId(null)}
                title="Delete this note?"
                description="This note will be permanently removed. This action cannot be undone."
                processing={deletingNote}
                onConfirm={deleteNote}
            />
        </>
    );
}
