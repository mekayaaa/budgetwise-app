<?php

namespace App\Http\Controllers;

use App\Models\InflationNote;
use App\Services\InflationDataService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class InflationNoteController extends Controller
{
    public function __construct(
        private readonly InflationDataService $inflationData
    ) {}

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateNote($request);

        $rate = $this->inflationData->rateForYear($validated['year']);

        if ($rate === null) {
            throw ValidationException::withMessages([
                'year' => 'Choose a year that is available in the World Bank dataset.',
            ]);
        }

        $request->user()->inflationNotes()->create([
            'year' => $validated['year'],
            'inflation_rate' => $rate,
            'note' => $validated['note'],
        ]);

        return back()->with('success', 'Note added successfully.');
    }

    public function update(Request $request, InflationNote $inflationNote): RedirectResponse
    {
        $note = $request->user()
            ->inflationNotes()
            ->findOrFail($inflationNote->id);

        $validated = $this->validateNote($request, $note);

        $rate = $this->inflationData->rateForYear($validated['year']);

        if ($rate === null) {
            throw ValidationException::withMessages([
                'year' => 'Choose a year that is available in the World Bank dataset.',
            ]);
        }

        $note->update([
            'year' => $validated['year'],
            'inflation_rate' => $rate,
            'note' => $validated['note'],
        ]);

        return back()->with('success', 'Note updated successfully.');
    }

    public function destroy(Request $request, InflationNote $inflationNote): RedirectResponse
    {
        $note = $request->user()
            ->inflationNotes()
            ->findOrFail($inflationNote->id);

        $note->delete();

        return back()->with('success', 'Note deleted successfully.');
    }

    /**
     * @return array{year: int, note: string}
     */
    private function validateNote(Request $request, ?InflationNote $note = null): array
    {
        $validated = $request->validate([
            'year' => [
                'required',
                'integer',
                Rule::unique('inflation_notes')
                    ->where('user_id', $request->user()->id)
                    ->ignore($note?->id),
            ],
            'note' => ['required', 'string', 'max:1000'],
        ]);

        return [
            'year' => (int) $validated['year'],
            'note' => (string) $validated['note'],
        ];
    }
}
