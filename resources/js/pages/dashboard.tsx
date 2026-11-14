// import { Head } from '@inertiajs/react';
// import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
// import { dashboard } from '@/routes';

// export default function Dashboard() {
//     return (
//         <>
//             <Head title="Dashboard" />
//             <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
//                 <div className="grid auto-rows-min gap-4 md:grid-cols-3">
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                 </div>
//                 <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
//                     <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                 </div>
//             </div>
//         </>
//     );
// }

// Dashboard.layout = {
//     breadcrumbs: [
//         {
//             title: 'Dashboard',
//             href: dashboard(),
//         },
//     ],
// };

import { Head, Link } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { dashboard } from "@/routes";

interface Book {
    id: number;
    title: string;
    stock: number;
}

interface Borrowing {
    id: number;
    status: string;
    borrow_date?: string;
    return_date?: string;
    created_at?: string;
    book?: {
        id: number;
        title: string;
    };
    user?: {
        id: number;
        name: string;
    };
}

export default function Dashboard() {
    const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
    const [books, setBooks] = useState<Book[]>([]);
    const [totalBorrowings, setTotalBorrowings] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        fetch("/borrowings", {
            headers: {
                Accept: "application/json",
                "X-Requested-With": "XMLHttpRequest",
            },
        })
            .then((res) => res.json())
            .then((data) => {
                setBorrowings(data.borrowings?.data ?? []);
                setTotalBorrowings(data.borrowings?.total ?? 0);
                setBooks(data.books ?? []);
            })
            .catch((err) => console.error("Gagal memuat data dashboard:", err))
            .finally(() => setLoading(false));
    }, []);

    const totalStock = books.reduce(
        (sum, book) => sum + Number(book.stock || 0),
        0,
    );
    const activeBorrowingsCount = borrowings.filter(
        (b) => b.status === "Dipinjam",
    ).length;

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* 3 Kartu Statistik di Bagian Atas */}
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="flex flex-col justify-between rounded-xl border border-sidebar-border/70 bg-white p-6 shadow-xs dark:border-sidebar-border dark:bg-neutral-900">
                        <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                            Koleksi Buku & Stok
                        </span>
                        <div className="mt-4 flex items-baseline justify-between">
                            <span className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">
                                {loading ? "..." : books.length}
                            </span>
                            <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                {loading
                                    ? "..."
                                    : `${totalStock} stok tersedia`}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-sidebar-border/70 bg-white p-6 shadow-xs dark:border-sidebar-border dark:bg-neutral-900">
                        <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                            Sedang Dipinjam (Halaman Ini)
                        </span>
                        <div className="mt-4 flex items-baseline justify-between">
                            <span className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                                {loading ? "..." : activeBorrowingsCount}
                            </span>
                            <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                Buku belum dikembalikan
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-sidebar-border/70 bg-white p-6 shadow-xs dark:border-sidebar-border dark:bg-neutral-900">
                        <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                            Total Riwayat Peminjaman
                        </span>
                        <div className="mt-4 flex items-baseline justify-between">
                            <span className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">
                                {loading ? "..." : totalBorrowings}
                            </span>
                            <Link
                                href="/borrowings"
                                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                            >
                                Kelola Peminjaman &rarr;
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Tabel Peminjaman Terbaru di Bagian Bawah */}
                <div className="relative flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-6 dark:border-sidebar-border dark:bg-neutral-900">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                                Peminjaman Terbaru
                            </h2>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                Daftar transaksi peminjaman buku terakhir
                            </p>
                        </div>
                        <Link
                            href="/borrowings"
                            className="rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                                <tr>
                                    <th className="px-3 py-3">Buku</th>
                                    <th className="px-3 py-3">Peminjam</th>
                                    <th className="px-3 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-3 py-8 text-center text-neutral-500"
                                        >
                                            Memuat data...
                                        </td>
                                    </tr>
                                ) : borrowings.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-3 py-8 text-center text-neutral-500"
                                        >
                                            Belum ada data peminjaman.
                                        </td>
                                    </tr>
                                ) : (
                                    borrowings.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                                        >
                                            <td className="px-3 py-3 font-medium text-neutral-900 dark:text-neutral-100">
                                                {item.book?.title ?? "-"}
                                            </td>
                                            <td className="px-3 py-3 text-neutral-600 dark:text-neutral-300">
                                                {item.user?.name ?? "-"}
                                            </td>
                                            <td className="px-3 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        item.status ===
                                                        "Dipinjam"
                                                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                                                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                                    }`}
                                                >
                                                    {item.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: "Dashboard",
            href: dashboard(),
        },
    ],
};
