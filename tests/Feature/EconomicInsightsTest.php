<?php

namespace Tests\Feature;

use App\Models\InflationNote;
use App\Models\User;
use App\Services\InflationDataService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EconomicInsightsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
    }

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get(route('economic-insights.index'))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_users_see_world_bank_data(): void
    {
        $this->fakeWorldBankData([
            2024 => 3.2,
            2023 => 6.0,
        ]);

        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('economic-insights.index'));

        $response->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('economic-insights/index')
                ->where('hasData', true)
                ->where('latestInflation.year', 2024)
                ->where('latestInflation.inflation', 3.2)
                ->has('history.data', 2)
                ->has('availableYears', 2)
                ->has('notes', 0)
        );
    }

    public function test_world_bank_response_is_cached_for_24_hours(): void
    {
        $this->fakeWorldBankData([
            2024 => 3.2,
            2023 => 6.0,
        ]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('economic-insights.index'))
            ->assertOk();

        $this->actingAs($user)
            ->get(route('economic-insights.index'))
            ->assertOk();

        Http::assertSentCount(1);
    }

    public function test_fallback_data_is_used_when_the_api_fails(): void
    {
        Cache::put(
            InflationDataService::FALLBACK_KEY,
            [['year' => 2022, 'inflation' => 5.82]],
            now()->addDays(30)
        );

        Http::fake([
            InflationDataService::API_URL.'*' => Http::response('Unavailable', 500),
        ]);

        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('economic-insights.index'));

        $response->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->where('hasData', true)
                ->where('latestInflation.year', 2022)
                ->where('latestInflation.inflation', 5.82)
        );
    }

    public function test_page_handles_a_missing_api_and_an_empty_fallback(): void
    {
        Http::fake([
            InflationDataService::API_URL.'*' => Http::response('Unavailable', 500),
        ]);

        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('economic-insights.index'));

        $response->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->where('hasData', false)
                ->where('latestInflation', null)
                ->has('history.data', 0)
                ->has('availableYears', 0)
        );
    }

    public function test_users_only_see_their_own_inflation_notes(): void
    {
        $this->fakeWorldBankData([
            2024 => 3.2,
            2023 => 6.0,
        ]);

        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        InflationNote::create([
            'user_id' => $user->id,
            'year' => 2024,
            'inflation_rate' => 3.2,
            'note' => 'My private note',
        ]);

        InflationNote::create([
            'user_id' => $otherUser->id,
            'year' => 2023,
            'inflation_rate' => 6.0,
            'note' => 'Another user note',
        ]);

        $response = $this->actingAs($user)->get(route('economic-insights.index'));

        $response->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->has('notes', 1)
                ->where('notes.0.year', 2024)
                ->where('notes.0.note', 'My private note')
        );
    }

    public function test_history_is_paginated_ten_years_at_a_time(): void
    {
        $years = [];

        foreach (range(2000, 2024) as $year) {
            $years[$year] = 2.5;
        }

        $this->fakeWorldBankData($years);

        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(
            route('economic-insights.index', ['page' => 2])
        );

        $response->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->where('history.current_page', 2)
                ->where('history.last_page', 3)
                ->has('history.data', 10)
                ->where('history.data.0.year', 2005)
                ->where('history.data.9.year', 2014)
        );
    }

    /**
     * @param  array<int, float>  $values
     */
    private function fakeWorldBankData(array $values): void
    {
        $records = collect($values)
            ->map(fn (float $value, int $year) => [
                'date' => (string) $year,
                'value' => $value,
            ])
            ->values()
            ->all();

        Http::fake([
            InflationDataService::API_URL.'*' => Http::response([
                ['page' => 1, 'pages' => 1, 'per_page' => 100, 'total' => count($records)],
                $records,
            ]),
        ]);
    }
}
