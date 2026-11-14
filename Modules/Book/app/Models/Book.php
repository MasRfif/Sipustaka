<?php

namespace Modules\Book\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\UseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Book\Database\Factories\BookFactory;
use Modules\Borrowing\Models\Borrowing;

#[UseFactory(BookFactory::class)]
#[Fillable(['title', 'author', 'publisher', 'year_terbit', 'stock'])]
class Book extends Model
{
    /** @use HasFactory<BookFactory> */
    use HasFactory;

    public function borrowings()
    {
        return $this->hasMany(Borrowing::class);
    }
}
