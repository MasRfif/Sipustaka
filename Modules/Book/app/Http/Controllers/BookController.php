<?php

namespace Modules\Book\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Book\Http\Requests\StoreBookRequest;
use Modules\Book\Http\Requests\UpdateBookRequest;
use Modules\Book\Models\Book;

class BookController extends Controller
{
    public function index(Request $request): Response
    {
        $search = (string) $request->query('search', '');

        return Inertia::render('Book/Index', [
            'books' => Book::query()
                ->when($search, fn ($query) => $query->where(function ($query) use ($search) {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhere('author', 'like', "%{$search}%")
                        ->orWhere('publisher', 'like', "%{$search}%");
                }))
                ->latest()
                ->paginate(8)
                ->withQueryString(),
            'filters' => ['search' => $search],
        ]);
    }

    public function store(StoreBookRequest $request): RedirectResponse
    {
        Book::create($request->validated());

        return to_route('books.index')->with('success', 'Buku berhasil ditambahkan.');
    }

    public function update(UpdateBookRequest $request, Book $book): RedirectResponse
    {
        $book->update($request->validated());

        return to_route('books.index')->with('success', 'Buku berhasil diubah.');
    }

    public function destroy(Book $book): RedirectResponse
    {
        $book->delete();

        return to_route('books.index')->with('success', 'Buku berhasil dihapus.');
    }
}
