<?php

namespace App\Http\Controllers;

use App\Services\InflationDataService;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class EconomicInsightController extends Controller
{
    public function __construct(
        private readonly InflationDataService $inflationData
    ) {}

    public function index(): Response
    {
        $data = $this->inflationData->get();
        $latestInflation = $this->inflationData->latest($data);

        // The API returns one annual value per year. Show the latest ten years
        // per page, newest page first, while rendering each page oldest to
        // newest so the bar chart reads left to right.
        $perPage = 10;
        $page = LengthAwarePaginator::resolveCurrentPage();

        $ordered = collect($data)->sortByDesc('year')->values();

        $history = new LengthAwarePaginator(
            $ordered->forPage($page, $perPage)->values(),
            $ordered->count(),
            $perPage,
            $page,
            [
                'path' => route('economic-insights.index'),
                'pageName' => 'page',
            ]
        );

        $history->setCollection(
            $history->getCollection()->reverse()->values()
        );

        $user = request()->user();

        return Inertia::render('economic-insights/index', [
            'latestInflation' => $latestInflation,
            'hasData' => $data !== [],
            'history' => $history->withQueryString(),
            'availableYears' => $ordered->pluck('year')->values(),
            'notes' => $user->inflationNotes()
                ->orderByDesc('year')
                ->get(['id', 'year', 'inflation_rate', 'note', 'updated_at']),
        ]);
    }
}
