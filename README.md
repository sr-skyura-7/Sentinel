# SENTINEL — Sistem Keamanan & Layanan Satpam UIN SAIZU Purwokerto

Aplikasi web full-stack untuk manajemen layanan keamanan kampus, penitipan barang, pelaporan barang hilang/temuan, log mutasi shift, inventaris pos, dan portal informasi mahasiswa.

## Teknologi

- **Frontend (`apps/web`)**: Next.js 15 (App Router), React 19, Tailwind CSS v4, Lucide Icons, `qrcode.react`
- **Backend (`apps/api`)**: Express, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `multer` (upload foto), `zod`
- **Database (`packages/database`)**: MySQL + Prisma ORM (`@prisma/client`)

## Struktur Monorepo

```text
├── apps/
│   ├── api/                 # REST API Express (port 4000)
│   └── web/                 # Aplikasi Next.js (port 3000)
├── packages/
│   └── database/            # Schema Prisma, seed data, dan schema.sql
├── docker-compose.prod.yml  # Konfigurasi Docker produksi
├── .env.example             # Contoh variabel lingkungan
└── package.json             # NPM workspaces & skrip root
```

## Fitur Utama

- **Portal Publik & Mahasiswa (`/`, `/portal-mahasiswa`)**: Informasi layanan keamanan, pencarian status barang temuan, dan pengajuan laporan barang hilang/temuan (dengan unggah foto opsional).
- **Dashboard Petugas (`/dashboard`)**: Ringkasan metrik operasional real-time, aktivitas terbaru penitipan & laporan, tampilan kartu/list, modal detail transaksi, dan aksi cepat.
- **Penitipan Barang (`/penitipan`)**: Pencatatan barang titipan dengan foto, kode tiket otomatis, QR Code, serta verifikasi pengambilan menggunakan tanda tangan digital.
- **Laporan Hilang & Temuan (`/laporan`)**: Pencatatan laporan, pencocokan otomatis (*Auto-Match*) antara laporan hilang dan temuan, penguncian detail laporan yang sudah tercatat, serta pengesahan Berita Acara Serah Terima (BAST) dengan tanda tangan digital.
- **Log Mutasi & Inventaris Pos (`/mutasi`)**: Pencatatan log serah terima shift dan pengelolaan inventaris pos jaga (CRUD).
- **Manajemen Petugas & Pengaturan (`/petugas`, `/pengaturan`)**: Pengelolaan data petugas (`KOMANDAN` / `SATPAM`), jadwal shift, serta konfigurasi aplikasi dan tema (Dark/Light mode).

## Menjalankan di Lokal (Laragon / MySQL)

1. **Siapkan database & environment**:
   - Pastikan layanan **MySQL** aktif di port `3306` (misalnya melalui Laragon).
   - Salin `.env.example` menjadi `.env` (jika belum ada) dan sesuaikan `DATABASE_URL` serta konfigurasi lainnya.
2. **Install dependencies & siapkan database**:
   ```bash
   npm install
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
   *(Opsional: Anda juga dapat mengimpor `packages/database/schema.sql` melalui phpMyAdmin.)*
3. **Jalankan Frontend & Backend secara bersamaan**:
   ```bash
   npm run dev
   ```
4. **Akses di browser**:
   - **Landing Page**: `http://localhost:3000`
   - **Portal Mahasiswa**: `http://localhost:3000/portal-mahasiswa`
   - **Login Petugas**: `http://localhost:3000/login`
     - Akun Demo Komandan: `petugas@uin-saizu.ac.id` / `sentinel123`
     - Akun Demo Satpam: `agus.setiawan@uin-saizu.ac.id` / `sentinel123`
   - **API Health Check**: `http://localhost:4000/api/health`

## Skrip NPM

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan `@sentinel/api` dan `@sentinel/web` secara bersamaan |
| `npm run dev:api` | Menjalankan server API saja (port `4000`) |
| `npm run dev:web` | Menjalankan frontend Next.js saja (port `3000`) |
| `npm run build` | Build produksi untuk API dan Web |
| `npm run typecheck` | Menjalankan pengecekan tipe TypeScript (`tsc --noEmit`) |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Sinkronisasi schema Prisma ke database MySQL |
| `npm run db:seed` | Mengisi database dengan data awal/demo |

## Deploy ke Cloud VPS

Gunakan Docker Compose produksi:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Atau jalankan `npm run build`, lalu jalankan `@sentinel/api` (port `4000`) dan `@sentinel/web` (port `3000`) menggunakan PM2 di balik Nginx reverse proxy.
