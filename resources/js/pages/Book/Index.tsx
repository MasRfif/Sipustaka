import { Head, router, useForm, usePage } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import InputError from "@/components/input-error";

type Book = {
    id: number;
    title: string;
    author: string;
    publisher: string;
    year_terbit: number;
    stock: number;
};

type BookForm = Omit<Book, "id">;

type Props = {
    books: {
        data: Book[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: { search: string };
};

const emptyBook: BookForm = {
    title: "",
    author: "",
    publisher: "",
    year_terbit: new Date().getFullYear(),
    stock: 0,
};

export default function BookIndex({ books, filters }: Props) {
    const [editing, setEditing] = useState<Book | null>(null);
    const form = useForm<BookForm>(emptyBook);
    const page = usePage();
    const flash = page.props.flash as { success?: string } | undefined;
    const isAdmin = page.props.auth.user.role === "admin";

    function edit(book: Book) {
        setEditing(book);
        form.setData({
            title: book.title,
            author: book.author,
            publisher: book.publisher,
            year_terbit: book.year_terbit,
            stock: book.stock,
        });
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setEditing(null);
            },
        };

        if (editing) {
            form.put(`/books/${editing.id}`, options);
        } else {
            form.post("/books", options);
        }
    }

    return (
        <>
            <Head title="Buku" />
            <div className="min-h-screen space-y-8 bg-white p-6 text-black lg:p-10">
                <header className="max-w-3xl space-y-3">
                    <p className="text-sm font-medium tracking-[0.2em] text-black uppercase">
                        Koleksi kampus
                    </p>
                    <h1 className="font-serif text-4xl tracking-[-0.03em] text-black">
                        Buku yang tersedia
                    </h1>
                    <p className="max-w-xl text-black">
                        Kelola katalog dengan informasi yang ringkas dan mudah
                        dibaca anggota perpustakaan.
                    </p>
                </header>

                {flash?.success && (
                    <p className="border-l-4 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm text-black">
                        {flash.success}
                    </p>
                )}

                <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <section className="space-y-4">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.get(
                                    "/books",
                                    {
                                        search: (
                                            event.currentTarget.elements.namedItem(
                                                "search",
                                            ) as HTMLInputElement
                                        ).value,
                                    },
                                    { preserveState: true, replace: true },
                                );
                            }}
                            className="flex gap-3"
                        >
                            <Input
                                name="search"
                                defaultValue={filters.search}
                                placeholder="Cari judul, penulis, atau penerbit"
                                className="max-w-md bg-white text-black placeholder:text-black/60 dark:bg-white dark:text-black"
                            />
                            <Button
                                type="submit"
                                variant="outline"
                                className="bg-white text-black hover:bg-zinc-100 hover:text-black dark:bg-white dark:text-black"
                            >
                                Cari
                            </Button>
                        </form>

                        <div className="overflow-x-auto border-y border-zinc-200">
                            <table className="w-full text-left text-sm text-black">
                                <thead className="border-b border-zinc-200 text-xs tracking-wider text-black uppercase">
                                    <tr>
                                        <th className="px-3 py-4">Judul</th>
                                        <th className="px-3 py-4">Penulis</th>
                                        <th className="px-3 py-4">Penerbit</th>
                                        <th className="px-3 py-4">Tahun</th>
                                        <th className="px-3 py-4">Stok</th>
                                        <th className="px-3 py-4" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {books.data.map((book) => (
                                        <tr
                                            key={book.id}
                                            className="border-b border-zinc-100"
                                        >
                                            <td className="px-3 py-4 font-medium text-black">
                                                {book.title}
                                            </td>
                                            <td className="px-3 py-4 text-black">
                                                {book.author}
                                            </td>
                                            <td className="px-3 py-4 text-black">
                                                {book.publisher}
                                            </td>
                                            <td className="px-3 py-4 text-black">
                                                {book.year_terbit}
                                            </td>
                                            <td className="px-3 py-4 text-black">
                                                {book.stock}
                                            </td>
                                            <td className="px-3 py-4">
                                                <div className="flex gap-2">
                                                    {isAdmin && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="text-black hover:bg-zinc-100 hover:text-black dark:text-black"
                                                                onClick={() =>
                                                                    edit(book)
                                                                }
                                                            >
                                                                Ubah
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="text-red-700 hover:bg-red-50 hover:text-red-800"
                                                                onClick={() =>
                                                                    router.delete(
                                                                        `/books/${book.id}`,
                                                                        {
                                                                            preserveScroll: true,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                Hapus
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <nav className="flex flex-wrap gap-2">
                            {books.links.map((link) => (
                                <Button
                                    key={link.label}
                                    variant={
                                        link.active ? "default" : "outline"
                                    }
                                    size="sm"
                                    disabled={!link.url}
                                    className={
                                        link.active
                                            ? "bg-black text-white hover:bg-zinc-800 dark:bg-black dark:text-white"
                                            : "bg-white text-black hover:bg-zinc-100 dark:bg-white dark:text-black"
                                    }
                                    onClick={() =>
                                        link.url &&
                                        router.get(
                                            link.url,
                                            {},
                                            { preserveState: true },
                                        )
                                    }
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </nav>
                    </section>

                    {isAdmin && (
                        <form
                            onSubmit={submit}
                            className="h-fit space-y-5 border border-zinc-200 bg-white p-5 text-black"
                        >
                            <div>
                                <h2 className="font-serif text-2xl text-black">
                                    {editing ? "Ubah buku" : "Tambah buku"}
                                </h2>
                                <p className="mt-1 text-sm text-black">
                                    Lengkapi detail katalog.
                                </p>
                            </div>
                            {(["title", "author", "publisher"] as const).map(
                                (field) => (
                                    <div key={field} className="space-y-2">
                                        <Label
                                            htmlFor={field}
                                            className="text-black dark:text-black"
                                        >
                                            {field === "title"
                                                ? "Judul"
                                                : field === "author"
                                                  ? "Penulis"
                                                  : "Penerbit"}
                                        </Label>
                                        <Input
                                            id={field}
                                            className="bg-white text-black dark:bg-white dark:text-black"
                                            value={form.data[field]}
                                            onChange={(event) =>
                                                form.setData(
                                                    field,
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={form.errors[field]}
                                        />
                                    </div>
                                ),
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="year_terbit"
                                        className="text-black dark:text-black"
                                    >
                                        Tahun terbit
                                    </Label>
                                    <Input
                                        id="year_terbit"
                                        type="number"
                                        className="bg-white text-black dark:bg-white dark:text-black"
                                        value={form.data.year_terbit}
                                        onChange={(event) =>
                                            form.setData(
                                                "year_terbit",
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.year_terbit}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="stock"
                                        className="text-black dark:text-black"
                                    >
                                        Stok
                                    </Label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        min="0"
                                        className="bg-white text-black dark:bg-white dark:text-black"
                                        value={form.data.stock}
                                        onChange={(event) =>
                                            form.setData(
                                                "stock",
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.stock} />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    disabled={form.processing}
                                    className="bg-black text-white hover:bg-zinc-800 dark:bg-black dark:text-white"
                                >
                                    {editing
                                        ? "Simpan perubahan"
                                        : "Tambah buku"}
                                </Button>
                                {editing && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="text-black hover:bg-zinc-100 hover:text-black dark:text-black"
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
                    )}
                </div>
            </div>
        </>
    );
}
