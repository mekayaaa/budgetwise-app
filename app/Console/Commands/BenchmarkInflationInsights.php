<?php

namespace App\Console\Commands;

use App\Services\InflationDataService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class BenchmarkInflationInsights extends Command
{
    protected $signature = 'insights:benchmark';

    protected $description = 'Measure uncached vs cached World Bank data and the paginated payload size';

    public function handle(InflationDataService $inflationData): int
    {
        Cache::forget(InflationDataService::CACHE_KEY);
        Cache::forget(InflationDataService::FALLBACK_KEY);

        $coldStart = hrtime(true);
        $data = $inflationData->get();
        $coldMs = (hrtime(true) - $coldStart) / 1_000_000;

        if ($data === []) {
            $this->error('No data was returned. Check the network connection or the fallback cache.');

            return self::FAILURE;
        }

        $warmStart = hrtime(true);
        $inflationData->get();
        $warmMs = (hrtime(true) - $warmStart) / 1_000_000;

        $fullPayload = strlen(json_encode($data, JSON_THROW_ON_ERROR));

        $latestPage = collect($data)
            ->sortByDesc('year')
            ->take(10)
            ->reverse()
            ->values()
            ->all();

        $pagePayload = strlen(json_encode($latestPage, JSON_THROW_ON_ERROR));

        $this->newLine();
        $this->info('BudgetWise - Economic Insights benchmark');
        $this->line('Cache store: '.config('cache.default'));
        $this->line('Years returned: '.count($data));
        $this->newLine();

        $this->table(
            ['Measurement', 'Result'],
            [
                ['Cold request (API + cache write)', number_format($coldMs, 2).' ms'],
                ['Warm request (cache read)', number_format($warmMs, 2).' ms'],
                ['Full-series JSON payload', number_format($fullPayload / 1024, 2).' KB'],
                ['Paginated JSON payload (10 years)', number_format($pagePayload / 1024, 2).' KB'],
                [
                    'Payload reduction',
                    number_format((1 - ($pagePayload / $fullPayload)) * 100, 1).'%',
                ],
            ]
        );

        $this->newLine();
        $this->comment(
            'Cold includes the external HTTP request and is network-dependent. '
            .'Warm reflects the 24-hour cache used by the insights page.'
        );

        return self::SUCCESS;
    }
}
