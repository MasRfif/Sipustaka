import { Head, usePage } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

type Book = { id: number; title: string; stock: number };
type Borrowing = {
    id: number;
    nama_peminjam: string;
    tanggal_pinjam: string;
    tanggal_kembali: string | null;
    status: 'Dipinjam' | 'Dikembalikan';
    proof_path: string | null;
    book: Book;
    user: { name: string };
};
type FormData = {
    book_id: string;
    nama_peminjam: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: Borrowing['status'];
    proof: File | null;
};
type Errors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
    book_id: '',
    nama_peminjam: '',
    tanggal_pinjam: new Date().toISOString().slice(0, 10),
    tanggal_kembali: '',
    status: 'Dipinjam',
    proof: null,
};

function csrfToken() {
    return (
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') ?? ''
    );
}

export default function BorrowingIndex() {
    const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
    const [books, setBooks] = useState<Book[]>([]);
    const [form, setForm] = useState<FormData>(initialForm);
    const [editing, setEditing] = useState<number | null>(null);
    const [errors, setErrors] = useState<Errors>({});
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const isAdmin = usePage().props.auth.user.role === 'admin';

    async function loadBorrowings() {
        setLoading(true);
        const response = await fetch('/borrowings', {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const data = await response.json();
        setBorrowings(data.borrowings.data);
        setBooks(data.books);
        setLoading(false);
    }

    useEffect(() => {
        void loadBorrowings();
    }, []);

    function updateField<K extends keyof FormData>(
        field: K,
        value: FormData[K],
    ) {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
    }

    function edit(borrowing: Borrowing) {
        setEditing(borrowing.id);
        setForm({
            book_id: String(borrowing.book.id),
            nama_peminjam: borrowing.nama_peminjam,
            tanggal_pinjam: borrowing.tanggal_pinjam.slice(0, 10),
            tanggal_kembali: borrowing.tanggal_kembali?.slice(0, 10) ?? '',
            status: borrowing.status,
            proof: null,
        });
    }

    async function submit(event: FormEvent) {
        event.preventDefault();
        setErrors({});
        setMessage('');
        const data = new FormData();
        data.append('book_id', form.book_id);
        data.append('nama_peminjam', form.nama_peminjam);
        data.append('tanggal_pinjam', form.tanggal_pinjam);
        data.append('tanggal_kembali', form.tanggal_kembali);
        data.append('status', form.status);
        if (form.proof) data.append('proof', form.proof);
        if (editing) data.append('_method', 'PUT');

        const response = await fetch(
            editing ? `/borrowings/${editing}` : '/borrowings',
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                body: data,
            },
        );
        const result = await response.json();
        if (response.status === 422) {
            setErrors(result.errors ?? {});
            return;
        }
        if (!response.ok) {
            setMessage(result.message ?? 'Operasi tidak dapat diproses.');
            return;
        }
        setMessage(result.message);
        setEditing(null);
        setForm(initialForm);
        await loadBorrowings();
    }

    async function remove(id: number) {
        const response = await fetch(`/borrowings/${id}`, {
            method: 'DELETE',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': csrfToken(),
            },
        });
        const result = await response.json();
        setMessage(result.message ?? 'Peminjaman dihapus.');
        await loadBorrowings();
    }

    return (
        <>
            <Head title="Peminjaman" />
            <div className="space-y-8 p-6 lg:p-10">
                <header className="max-w-3xl space-y-3">
                    <p className="text-sm font-medium tracking-[0.2em] text-amber-700 uppercase">
                        Sirkulasi
                    </p>
                    <h1 className="font-serif text-4xl tracking-[-0.03em] text-zinc-900">
                        Peminjaman buku
                    </h1>
                    <p className="text-zinc-600">
                        Catat peminjaman tanpa meninggalkan halaman ini.
                    </p>
                </header>
                {message && (
                    <p className="border-l-4 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {message}
                    </p>
                )}
                <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <section className="overflow-x-auto border-y border-zinc-200">
                        {loading ? (
                            <p className="p-6 text-sm text-zinc-500">
                                Memuat data...
                            </p>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-zinc-200 text-xs tracking-wider text-zinc-500 uppercase">
                                    <tr>
                                        <th className="px-3 py-4">Peminjam</th>
                                        <th className="px-3 py-4">Buku</th>
                                        {isAdmin && (
                                            <th className="px-3 py-4">Akun</th>
                                        )}
                                        <th className="px-3 py-4">Tanggal</th>
                                        <th className="px-3 py-4">Status</th>
                                        <th className="px-3 py-4" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {borrowings.map((borrowing) => (
                                        <tr
                                            key={borrowing.id}
                                            className="border-b border-zinc-100"
                                        >
                                            <td className="px-3 py-4 font-medium">
                                                {borrowing.nama_peminjam}
                                            </td>
                                            <td className="px-3 py-4 text-zinc-600">
                                                {borrowing.book.title}
                                            </td>
                                            {isAdmin && (
                                                <td className="px-3 py-4 text-zinc-600">
                                                    {borrowing.user.name}
                                                </td>
                                            )}
                                            <td className="px-3 py-4 text-zinc-600">
                                                {borrowing.tanggal_pinjam}
                                            </td>
                                            <td className="px-3 py-4">
                                                {borrowing.status}
                                            </td>
                                            <td className="px-3 py-4">
                                                <div className="flex items-center gap-2">
                                                    {borrowing.proof_path && (
                                                        <a
                                                            className="text-amber-800 underline"
                                                            href={`/storage/${borrowing.proof_path}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            Bukti
                                                        </a>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            edit(borrowing)
                                                        }
                                                    >
                                                        Ubah
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-red-700"
                                                        onClick={() =>
                                                            void remove(
                                                                borrowing.id,
                                                            )
                                                        }
                                                    >
                                                        Hapus
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                    <form
                        onSubmit={submit}
                        className="h-fit space-y-5 border border-zinc-200 bg-white p-5"
                    >
                        <div>
                            <h2 className="font-serif text-2xl text-zinc-900">
                                {editing
                                    ? 'Ubah peminjaman'
                                    : 'Catat peminjaman'}
                            </h2>
                            <p className="mt-1 text-sm text-zinc-500">
                                Bukti file opsional, maksimal 2 MB.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="book_id">Buku</Label>
                            <select
                                id="book_id"
                                value={form.book_id}
                                onChange={(event) =>
                                    updateField('book_id', event.target.value)
                                }
                                className="h-10 w-full border border-zinc-300 bg-white px-3 text-sm"
                            >
                                <option value="">Pilih buku</option>
                                {books.map((book) => (
                                    <option key={book.id} value={book.id}>
                                        {book.title} ({book.stock})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.book_id} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="nama_peminjam">Nama peminjam</Label>
                            <Input
                                id="nama_peminjam"
                                value={form.nama_peminjam}
                                onChange={(event) =>
                                    updateField(
                                        'nama_peminjam',
                                        event.target.value,
                                    )
                                }
                            />
                            <InputError message={errors.nama_peminjam} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="tanggal_pinjam">
                                    Tanggal pinjam
                                </Label>
                                <Input
                                    id="tanggal_pinjam"
                                    type="date"
                                    value={form.tanggal_pinjam}
                                    onChange={(event) =>
                                        updateField(
                                            'tanggal_pinjam',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.tanggal_pinjam} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tanggal_kembali">
                                    Tanggal kembali
                                </Label>
                                <Input
                                    id="tanggal_kembali"
                                    type="date"
                                    value={form.tanggal_kembali}
                                    onChange={(event) =>
                                        updateField(
                                            'tanggal_kembali',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.tanggal_kembali} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                value={form.status}
                                onChange={(event) =>
                                    updateField(
                                        'status',
                                        event.target
                                            .value as FormData['status'],
                                    )
                                }
                                className="h-10 w-full border border-zinc-300 bg-white px-3 text-sm"
                            >
                                <option value="Dipinjam">Dipinjam</option>
                                <option value="Dikembalikan">
                                    Dikembalikan
                                </option>
                            </select>
                            <InputError message={errors.status} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="proof">Bukti peminjaman</Label>
                            <Input
                                id="proof"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(event) =>
                                    updateField(
                                        'proof',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <InputError message={errors.proof} />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit">
                                {editing
                                    ? 'Simpan perubahan'
                                    : 'Simpan peminjaman'}
                            </Button>
                            {editing && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => {
                                        setEditing(null);
                                        setForm(initialForm);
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
