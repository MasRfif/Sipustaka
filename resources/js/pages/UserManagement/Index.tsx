import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

type User = { id: number; name: string; email: string; role: 'admin' | 'user' };
type Props = {
    users: {
        data: User[];
        links: { url: string | null; label: string; active: boolean }[];
    };
};
type UserForm = {
    name: string;
    email: string;
    password: string;
    role: User['role'];
};

const initialForm: UserForm = {
    name: '',
    email: '',
    password: '',
    role: 'user',
};

export default function UserManagementIndex({ users }: Props) {
    const [editing, setEditing] = useState<User | null>(null);
    const form = useForm<UserForm>(initialForm);
    const page = usePage();
    const currentUserId = page.props.auth.user.id;
    const flash = page.props.flash as { success?: string } | undefined;

    function edit(user: User) {
        setEditing(user);
        form.setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
        });
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setEditing(null);
                form.reset();
            },
        };
        if (editing) form.put(`/user-management/${editing.id}`, options);
        else form.post('/user-management', options);
    }

    return (
        <>
            <Head title="Manajemen User" />
            <div className="space-y-8 p-6 lg:p-10">
                <header className="max-w-3xl space-y-3">
                    <p className="text-sm font-medium tracking-[0.2em] text-amber-700 uppercase">
                        Akses anggota
                    </p>
                    <h1 className="font-serif text-4xl tracking-[-0.03em] text-zinc-900">
                        Manajemen user
                    </h1>
                    <p className="text-zinc-600">
                        Atur akun dan peran tanpa mengubah akun admin yang
                        sedang digunakan.
                    </p>
                </header>
                {flash?.success && (
                    <p className="border-l-4 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {flash.success}
                    </p>
                )}
                <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <section className="overflow-x-auto border-y border-zinc-200">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-zinc-200 text-xs tracking-wider text-zinc-500 uppercase">
                                <tr>
                                    <th className="px-3 py-4">Nama</th>
                                    <th className="px-3 py-4">Email</th>
                                    <th className="px-3 py-4">Role</th>
                                    <th className="px-3 py-4" />
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.map((user) => {
                                    const isSelf = user.id === currentUserId;
                                    return (
                                        <tr
                                            key={user.id}
                                            className="border-b border-zinc-100"
                                        >
                                            <td className="px-3 py-4 font-medium">
                                                {user.name}
                                                {isSelf && (
                                                    <span className="ml-2 text-xs text-zinc-500">
                                                        (Anda)
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-3 py-4 text-zinc-600">
                                                {user.email}
                                            </td>
                                            <td className="px-3 py-4 capitalize">
                                                {user.role}
                                            </td>
                                            <td className="px-3 py-4">
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            edit(user)
                                                        }
                                                    >
                                                        Ubah
                                                    </Button>
                                                    {!isSelf && (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-red-700"
                                                            onClick={() =>
                                                                form.delete(
                                                                    `/user-management/${user.id}`,
                                                                    {
                                                                        preserveScroll: true,
                                                                    },
                                                                )
                                                            }
                                                        >
                                                            Hapus
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </section>
                    <form
                        onSubmit={submit}
                        className="h-fit space-y-5 border border-zinc-200 bg-white p-5"
                    >
                        <div>
                            <h2 className="font-serif text-2xl text-zinc-900">
                                {editing ? 'Ubah user' : 'Tambah user'}
                            </h2>
                            <p className="mt-1 text-sm text-zinc-500">
                                Role akun sendiri selalu dipertahankan sebagai
                                admin.
                            </p>
                        </div>
                        {(['name', 'email', 'password'] as const).map(
                            (field) => (
                                <div key={field} className="space-y-2">
                                    <Label htmlFor={field}>
                                        {field === 'name'
                                            ? 'Nama'
                                            : field === 'email'
                                              ? 'Email'
                                              : `Password${editing ? ' baru (opsional)' : ''}`}
                                    </Label>
                                    <Input
                                        id={field}
                                        type={
                                            field === 'password'
                                                ? 'password'
                                                : field === 'email'
                                                  ? 'email'
                                                  : 'text'
                                        }
                                        value={form.data[field]}
                                        onChange={(event) =>
                                            form.setData(
                                                field,
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors[field]} />
                                </div>
                            ),
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <select
                                id="role"
                                value={form.data.role}
                                onChange={(event) =>
                                    form.setData(
                                        'role',
                                        event.target.value as User['role'],
                                    )
                                }
                                className="h-10 w-full border border-zinc-300 bg-white px-3 text-sm"
                                disabled={editing?.id === currentUserId}
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                            <InputError message={form.errors.role} />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Simpan perubahan' : 'Tambah user'}
                            </Button>
                            {editing && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => {
                                        setEditing(null);
                                        form.reset();
                                    }}
                                >
                                    Batal
                                </Button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
