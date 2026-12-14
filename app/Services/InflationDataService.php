<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class InflationDataService
{
    public const API_URL = 'https://api.worldbank.org/v2/country/PHL/indicator/FP.CPI.TOTL.ZG';

    public const CACHE_KEY = 'philippines_inflation_data';

    public const FALLBACK_KEY = 'philippines_inflation_data_fallback';

    public const CACHE_HOURS = 24;

    public const FALLBACK_DAYS = 30;

    /**
     * Get Philippine inflation data, using the fresh cache first and the
     * long-lived fallback cache when the World Bank API is unavailable.
     *
     * @return array<int, array{year: int, inflation: float}>
     */
    public function get(): array
    {
        $cached = Cache::get(self::CACHE_KEY);

        if (is_array($cached) && $cached !== []) {
            return $cached;
        }

        $fresh = $this->fetchFresh();

        if ($fresh !== []) {
            Cache::put(
                self::CACHE_KEY,
                $fresh,
                now()->addHours(self::CACHE_HOURS)
            );

            Cache::put(
                self::FALLBACK_KEY,
                $fresh,
                now()->addDays(self::FALLBACK_DAYS)
            );

            return $fresh;
        }

        $fallback = Cache::get(self::FALLBACK_KEY, []);

        return is_array($fallback) ? $fallback : [];
    }

    /**
     * Fetch and normalize the annual inflation series from the World Bank.
     *
     * @return array<int, array{year: int, inflation: float}>
     */
    public function fetchFresh(): array
    {
        try {
            $response = Http::timeout(15)->get(self::API_URL, [
                'format' => 'json',
                'per_page' => 100,
            ]);

            if (! $response->successful()) {
                Log::warning(
                    'World Bank API returned an unsuccessful response: '.$response->status()
                );

                return [];
            }

            $json = $response->json();

            if (! isset($json[1]) || ! is_array($json[1])) {
                return [];
            }

            return collect($json[1])
                ->filter(fn ($item) => isset($item['date'], $item['value']))
                ->map(fn ($item) => [
                    'year' => (int) $item['date'],
                    'inflation' => (float) $item['value'],
                ])
                ->sortBy('year')
                ->values()
                ->all();
        } catch (\Throwable $e) {
            Log::warning(
                'World Bank API request failed: '.$e->getMessage()
            );

            return [];
        }
    }

    /**
     * @param  array<int, array{year: int, inflation: float}>  $data
     * @return array{year: int, inflation: float}|null
     */
    public function latest(array $data): ?array
    {
        return collect($data)->sortBy('year')->last();
    }

    public function rateForYear(int $year): ?float
    {
        $record = collect($this->get())->firstWhere('year', $year);

        return $record === null ? null : (float) $record['inflation'];
    }
}
