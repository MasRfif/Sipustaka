<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BorrowingPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_borrowings_route_returns_an_inertia_page_for_browser_navigation(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);

        $response = $this->actingAs($user)->get(route('borrowings.index'), [
            'X-Inertia' => 'true',
            'X-Requested-With' => 'XMLHttpRequest',
            'X-Inertia-Version' => '',
        ]);

        $response->assertSuccessful();
        $response->assertHeader('X-Inertia', 'true');
        $response->assertJsonPath('component', 'Borrowing/Index');
    }

    public function test_borrowings_route_returns_json_for_ajax_requests(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);

        $response = $this->actingAs($user)->getJson(route('borrowings.index'));

        $response->assertOk();
        $response->assertJsonStructure(['borrowings', 'books']);
    }
}
