# SiPustaka

SiPustaka adalah aplikasi perpustakaan kampus berbasis Laravel React Starter
Kit dengan arsitektur HMVC.

## Menjalankan proyek

1. Buat database MySQL bernama `db_sipustaka`.
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL.
3. Jalankan:

```bash
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
npm install
npm run dev
```

Akun demo:

- Admin: `admin@sipustaka.test` / `password`
- User: `user@sipustaka.test` / `password`

## Modul

- **Book** memakai CRUD Inertia. Admin mengelola buku; user hanya melihat
  daftar, pencarian, dan pagination.
- **Borrowing** memakai `fetch()` dan `FormData` untuk create, read, update,
  delete tanpa navigasi halaman. User hanya melihat record miliknya; admin
  melihat seluruh record.
- **UserManagement** hanya dapat diakses admin. Akun sendiri tidak dapat
  dihapus atau diturunkan rolenya.

Bukti peminjaman disimpan pada `storage/app/public/borrowings`, dicatat pada
kolom `proof_path`, tersedia sebagai tautan, dan dihapus saat diganti atau
record dihapus.

## Pembuktian praktikum

- Untuk 403, login sebagai user lalu buka `/user-management`.
- Untuk AJAX, buka DevTools → Network → Fetch/XHR, lalu lakukan create atau
  edit pada halaman `/borrowings`.
- Untuk storage, periksa folder `storage/app/public/borrowings` dan kolom
  `proof_path` pada tabel `borrowings` di phpMyAdmin.
# Sipustaka
