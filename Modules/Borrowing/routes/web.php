<?php

use Illuminate\Support\Facades\Route;
use Modules\Borrowing\Http\Controllers\BorrowingController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('borrowings', [BorrowingController::class, 'index'])->name('borrowings.index');
    Route::post('borrowings', [BorrowingController::class, 'store'])->name('borrowings.store');
    Route::put('borrowings/{borrowing}', [BorrowingController::class, 'update'])->name('borrowings.update');
    Route::delete('borrowings/{borrowing}', [BorrowingController::class, 'destroy'])->name('borrowings.destroy');
});
