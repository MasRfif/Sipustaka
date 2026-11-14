<?php

namespace Modules\Borrowing\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\UseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Book\Models\Book;
use Modules\Borrowing\Database\Factories\BorrowingFactory;

#[UseFactory(BorrowingFactory::class)]
#[Fillable([
    'user_id',
    'book_id',
    'nama_peminjam',
    'tanggal_pinjam',
    'tanggal_kembali',
    'status',
    'proof_path',
])]
class Borrowing extends Model
{
    /** @use HasFactory<BorrowingFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'tanggal_pinjam' => 'date',
            'tanggal_kembali' => 'date',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function book()
    {
        return $this->belongsTo(Book::class);
    }
}
