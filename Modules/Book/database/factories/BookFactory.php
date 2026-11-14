<?php

namespace Modules\Book\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Book\Models\Book;

class BookFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     */
    protected $model = Book::class;

    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        return [];
    }
}
