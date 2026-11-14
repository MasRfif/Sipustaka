<?php

namespace Modules\Borrowing\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Modules\Book\Models\Book;
use Modules\Borrowing\Http\Requests\StoreBorrowingRequest;
use Modules\Borrowing\Http\Requests\UpdateBorrowingRequest;
use Modules\Borrowing\Models\Borrowing;

class BorrowingController extends Controller
{
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $query = Borrowing::query()->with(['book', 'user'])->latest();

        if ($request->user()->role !== 'admin') {
            $query->where('user_id', $request->user()->id);
        }

        $payload = [
            'borrowings' => $query->paginate(8),
            'books' => Book::query()->orderBy('title')->get(['id', 'title', 'stock']),
        ];

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('Borrowing/Index', $payload);
    }

    public function store(StoreBorrowingRequest $request): JsonResponse
    {
        $borrowing = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $data['user_id'] = $request->user()->role === 'admin'
                ? ($data['user_id'] ?? $request->user()->id)
                : $request->user()->id;
            $book = Book::query()->lockForUpdate()->findOrFail($data['book_id']);

            if ($data['status'] === 'Dipinjam') {
                $this->decrementStock($book);
            }

            unset($data['proof']);
            if ($request->hasFile('proof')) {
                $data['proof_path'] = $request->file('proof')->store('borrowings', 'public');
            }

            return Borrowing::create($data)->load(['book', 'user']);
        });

        return response()->json([
            'message' => 'Peminjaman berhasil ditambahkan.',
            'borrowing' => $borrowing,
        ], 201);
    }

    public function update(UpdateBorrowingRequest $request, Borrowing $borrowing): JsonResponse
    {
        $oldProofPath = $borrowing->proof_path;
        $updated = DB::transaction(function () use ($request, $borrowing) {
            $data = $request->validated();
            $oldBook = Book::query()->lockForUpdate()->findOrFail($borrowing->book_id);
            $newBook = $oldBook->id === (int) $data['book_id']
                ? $oldBook
                : Book::query()->lockForUpdate()->findOrFail($data['book_id']);

            $this->restoreStockIfBorrowed($oldBook, $borrowing->status);
            if ($data['status'] === 'Dipinjam') {
                $this->decrementStock($newBook);
            }

            unset($data['proof']);
            if ($request->hasFile('proof')) {
                $data['proof_path'] = $request->file('proof')->store('borrowings', 'public');
            }
            $borrowing->update($data);

            return $borrowing->fresh()->load(['book', 'user']);
        });

        if ($request->hasFile('proof') && $oldProofPath) {
            Storage::disk('public')->delete($oldProofPath);
        }

        return response()->json([
            'message' => 'Peminjaman berhasil diubah.',
            'borrowing' => $updated,
        ]);
    }

    public function destroy(Borrowing $borrowing): JsonResponse
    {
        DB::transaction(function () use ($borrowing) {
            $book = Book::query()->lockForUpdate()->findOrFail($borrowing->book_id);
            $this->restoreStockIfBorrowed($book, $borrowing->status);
            $borrowing->delete();
        });

        if ($borrowing->proof_path) {
            Storage::disk('public')->delete($borrowing->proof_path);
        }

        return response()->json(['message' => 'Peminjaman berhasil dihapus.']);
    }

    private function decrementStock(Book $book): void
    {
        if ($book->stock < 1) {
            throw ValidationException::withMessages([
                'book_id' => 'Stok buku sedang habis.',
            ]);
        }

        $book->decrement('stock');
    }

    private function restoreStockIfBorrowed(Book $book, string $status): void
    {
        if ($status === 'Dipinjam') {
            $book->increment('stock');
        }
    }
}