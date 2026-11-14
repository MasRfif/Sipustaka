<?php

namespace Modules\Borrowing\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Borrowing\Models\Borrowing;

class BorrowingFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     */
    protected $model = Borrowing::class;

    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        return [];
    }
}
