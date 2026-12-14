<?php

namespace Tests\Feature;

use App\Models\InflationNote;
use App\Models\User;
use App\Services\InflationDataService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class InflationNoteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();

        $records = collect([
            2024 => 3.2,
            2023 => 6.0,
            2022 => 5.82,
        ])->map(fn (float $value, int $year) => [
            'date' => (string) $year,
            'value' => $value,
        ])->values()->all();

        Http::fake([
            InflationDataService::API_URL.'*' => Http::response([
                ['page' => 1, 'pages' => 1, 'per_page' => 100, 'total' => count($records)],
                $records,
            ]),
        ]);
    }

    public function test_a_user_can_create_a_note_linked_to_an_api_year(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('inflation-notes.store'), [
            'year' => 2024,
            'note' => 'Our grocery bill rose faster than the national average.',
        ]);

        $response->assertRedirect()->assertSessionHasNoErrors();

        $note = $user->inflationNotes()->firstOrFail();

        $this->assertSame(2024, $note->year);
        $this->assertSame('3.20', $note->inflation_rate);
        $this->assertSame(
            'Our grocery bill rose faster than the national average.',
            $note->note
        );
    }

    public function test_a_user_can_only_have_one_note_per_year(): void
    {
        $user = User::factory()->create();

        InflationNote::create([
            'user_id' => $user->id,
            'year' => 2024,
            'inflation_rate' => 3.2,
            'note' => 'First note',
        ]);

        $this->actingAs($user)
            ->post(route('inflation-notes.store'), [
                'year' => 2024,
                'note' => 'Duplicate note',
            ])
            ->assertSessionHasErrors('year');

        $this->assertDatabaseCount('inflation_notes', 1);
    }

    public function test_a_note_must_reference_an_available_api_year(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('inflation-notes.store'), [
                'year' => 1999,
                'note' => 'This year is not in the dataset.',
            ])
            ->assertSessionHasErrors('year');

        $this->assertDatabaseCount('inflation_notes', 0);
    }

    public function test_a_note_text_is_required(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('inflation-notes.store'), [
                'year' => 2024,
                'note' => '',
            ])
            ->assertSessionHasErrors('note');
    }

    public function test_a_user_can_update_their_own_note(): void
    {
        $user = User::factory()->create();

        $note = InflationNote::create([
            'user_id' => $user->id,
            'year' => 2023,
            'inflation_rate' => 6.0,
            'note' => 'Original note',
        ]);

        $this->actingAs($user)
            ->put(route('inflation-notes.update', $note), [
                'year' => 2024,
                'note' => 'Updated note',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $note->refresh();

        $this->assertSame(2024, $note->year);
        $this->assertSame('3.20', $note->inflation_rate);
        $this->assertSame('Updated note', $note->note);
    }

    public function test_a_user_cannot_update_another_users_note(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $note = InflationNote::create([
            'user_id' => $owner->id,
            'year' => 2023,
            'inflation_rate' => 6.0,
            'note' => 'Private note',
        ]);

        $this->actingAs($otherUser)
            ->put(route('inflation-notes.update', $note), [
                'year' => 2024,
                'note' => 'Hijacked',
            ])
            ->assertNotFound();
    }

    public function test_a_user_can_delete_their_own_note(): void
    {
        $user = User::factory()->create();

        $note = InflationNote::create([
            'user_id' => $user->id,
            'year' => 2022,
            'inflation_rate' => 5.82,
            'note' => 'Delete me',
        ]);

        $this->actingAs($user)
            ->delete(route('inflation-notes.destroy', $note))
            ->assertRedirect();

        $this->assertDatabaseMissing('inflation_notes', ['id' => $note->id]);
    }

    public function test_a_user_cannot_delete_another_users_note(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $note = InflationNote::create([
            'user_id' => $owner->id,
            'year' => 2022,
            'inflation_rate' => 5.82,
            'note' => 'Private note',
        ]);

        $this->actingAs($otherUser)
            ->delete(route('inflation-notes.destroy', $note))
            ->assertNotFound();

        $this->assertDatabaseHas('inflation_notes', ['id' => $note->id]);
    }
}
