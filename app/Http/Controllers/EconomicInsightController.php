<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class EconomicInsightController extends Controller
{
    public function index(): Response
    {
        $cacheKey = 'philippines_inflation_data';
        $fallbackKey = 'philippines_inflation_data_fallback';

        // Get recently cached data.
        $inflationData = Cache::get($cacheKey);

        if (!$inflationData) {
            try {
                // Request updated data from the World Bank API.
                $response = Http::timeout(15)->get(
                    'https://api.worldbank.org/v2/country/PHL/indicator/FP.CPI.TOTL.ZG',
                    [
                        'format' => 'json',
                        'per_page' => 100,
                    ]
                );

                if ($response->successful()) {
                    $json = $response->json();

                    if (isset($json[1]) && is_array($json[1])) {
                        $newData = collect($json[1])
                            ->filter(fn ($item) => $item['value'] !== null)
                            ->map(fn ($item) => [
                                'year' => (int) $item['date'],
                                'inflation' => (float) $item['value'],
                            ])
                            ->sortBy('year')
                            ->values()
                            ->all();

                        if (!empty($newData)) {
                            // Keep fresh data for 24 hours.
                            Cache::put(
                                $cacheKey,
                                $newData,
                                now()->addHours(24)
                            );

                            // Keep a backup for 30 days.
                            Cache::put(
                                $fallbackKey,
                                $newData,
                                now()->addDays(30)
                            );

                            $inflationData = $newData;
                        }
                    }
                }
            } catch (\Throwable $e) {
                // Log the error without crashing the page.
                Log::warning(
                    'World Bank API request failed: ' . $e->getMessage()
                );
            }
        }

        // Use backup data if fresh data is unavailable.
        if (!$inflationData) {
            $inflationData = Cache::get($fallbackKey, []);
        }

        $latestInflation = collect($inflationData)->last();

        return Inertia::render('economic-insights/index', [
            'inflationData' => $inflationData,
            'latestInflation' => $latestInflation,
            'hasData' => !empty($inflationData),
        ]);
    }
}
