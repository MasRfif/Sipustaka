<?php

namespace Modules\UserManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\UserManagement\Http\Requests\StoreUserRequest;
use Modules\UserManagement\Http\Requests\UpdateUserRequest;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('UserManagement/Index', [
            'users' => User::query()->latest()->paginate(8),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        User::create($request->validated());

        return to_route('user-management.index')->with('success', 'User berhasil ditambahkan.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        if ($user->is(auth()->user()) && $request->string('role')->toString() !== 'admin') {
            throw ValidationException::withMessages([
                'role' => 'Role akun sendiri tidak dapat diturunkan.',
            ]);
        }

        $data = $request->validated();
        if (filled($data['password'] ?? null)) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }
        $user->update($data);

        return to_route('user-management.index')->with('success', 'User berhasil diubah.');
    }

    public function destroy(User $user): RedirectResponse
    {
        if ($user->is(auth()->user())) {
            throw ValidationException::withMessages([
                'user' => 'Akun sendiri tidak dapat dihapus.',
            ]);
        }
        $user->delete();

        return to_route('user-management.index')->with('success', 'User berhasil dihapus.');
    }
}
