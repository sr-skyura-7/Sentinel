# Draf Tahap 4 — Bab V: Implementasi Sistem

---

## BAB V — IMPLEMENTASI SISTEM

### A. Lingkungan Pengembangan dan Struktur *Monorepo*

Implementasi sistem **SENTINEL** dibangun menggunakan arsitektur *monorepo* berbasis **NPM Workspaces** (`package.json` pada direktori root) yang menyatukan tiga paket utama dalam satu repositori terpadu:

**Tabel 5.1** Struktur *Workspace Monorepo* dan Teknologi Implementasi

| Paket / Workspace | Lokasi Direktori | Teknologi Utama | Port / Peran |
| :--- | :--- | :--- | :--- |
| `@sentinel/web` | `apps/web` | Next.js `15.2.3` (App Router), React `19.0.0`, Tailwind CSS `4.0.14`, `lucide-react`, `qrcode.react` | Port `3000` (Antarmuka Web Publik & Dashboard) |
| `@sentinel/api` | `apps/api` | Express `4.21.2`, TypeScript `5.8.2`, `jsonwebtoken`, `bcryptjs`, `multer`, `zod` | Port `4000` (Layanan REST API & Penyimpanan Unggahan) |
| `@sentinel/database` | `packages/database` | MySQL 8.0, Prisma ORM (`@prisma/client` `6.19.3`) | Port `3306` (Lapisan Skema & Akses Basis Data) |

Pada berkas `package.json` tingkat root, tim menyediakan skrip terstandarisasi untuk pengembangan dan verifikasi:
- `npm run dev`: Menjalankan server API (`tsx watch src/main.ts`) dan Next.js (`next dev -p 3000`) secara bersamaan menggunakan `concurrently`.
- `npm run typecheck`: Menjalankan pengecekan tipe TypeScript (`tsc --noEmit`) pada `@sentinel/api` dan `@sentinel/web`.
- `npm run build`: Melakukan kompilasi TypeScript backend dan *production build* Next.js.
- `npm run db:generate`, `npm run db:push`, dan `npm run db:seed`: Menghasilkan Prisma Client, menyinkronkan skema ke MySQL, dan mengisi data awal.

---

### B. Implementasi Basis Data dan *Seeding*

Skema basis data diimplementasikan pada [schema.prisma](file:///D:/Documents/UIN%20Saizu/INFA/Matkul/Pengembangan%20Perangkat%20Lunak/Sentinel/packages/database/prisma/schema.prisma) serta padanan DDL MySQL-nya pada [schema.sql](file:///D:/Documents/UIN%20Saizu/INFA/Matkul/Pengembangan%20Perangkat%20Lunak/Sentinel/packages/database/schema.sql) dengan *character set* `utf8mb4` dan *engine* `InnoDB`. Seluruh relasi kunci asing (`fk_custody_officer` dan `fk_mutation_officer`) menggunakan aturan `onDelete: SetNull` agar penghapusan akun petugas tidak menghilangkan jejak historis penitipan maupun log mutasi.

Untuk kebutuhan demonstrasi dan uji operasional awal, berkas [seed.ts](file:///D:/Documents/UIN%20Saizu/INFA/Matkul/Pengembangan%20Perangkat%20Lunak/Sentinel/packages/database/prisma/seed.ts) mengisi data awal secara idempoten (`upsert`) menggunakan *hash* `bcryptjs` untuk kata sandi bawaan:
1. **Data Petugas (`officers`):** 4 akun personel, terdiri atas 1 Komandan (`NRP 0108` — `petugas@uin-saizu.ac.id`, Pos Gerbang Utama, Shift Pagi) dan 3 Satpam (mencakup status `AKTIF` pada Pos Barat & Pos Rektorat serta 1 akun berstatus `CUTI` untuk skenario pengujian penolakan akses).
2. **Data Penitipan (`custody_items`):** 4 contoh transaksi awal (`T-021` s.d. `T-024`) dengan variasi status `DITITIPKAN`, `SIAP_DIAMBIL`, dan `SUDAH_DIAMBIL`.
3. **Data Laporan, Mutasi, dan Pengaturan:** Contoh laporan `TEMUAN`/`HILANG` (`LAP-019`, `LAP-018`, dst.), catatan buku mutasi shift, serta konfigurasi sistem awal.

#### 1. Tangkapan Layar Implementasi Basis Data MySQL (`sentinel_db`)
Berikut adalah bukti implementasi tabel dan data pada basis data MySQL (`sentinel_db`) melalui phpMyAdmin:

`[GAMBAR_PNG: docs/implementasi/officers.png]`
**Gambar 5.1** Implementasi Tabel `officers` pada Database MySQL (`sentinel_db`)

`[GAMBAR_PNG: docs/implementasi/custody_items.png]`
**Gambar 5.2** Implementasi Tabel `custody_items` pada Database MySQL (`sentinel_db`)

`[GAMBAR_PNG: docs/implementasi/item_reports.png]`
**Gambar 5.3** Implementasi Tabel `item_reports` pada Database MySQL (`sentinel_db`)

`[GAMBAR_PNG: docs/implementasi/mutation_logs.png]`
**Gambar 5.4** Implementasi Tabel `mutation_logs` pada Database MySQL (`sentinel_db`)

`[GAMBAR_PNG: docs/implementasi/app_settings.png]`
**Gambar 5.5** Implementasi Tabel `app_settings` pada Database MySQL (`sentinel_db`)

---

### C. Implementasi *Backend* dan Keamanan Sistem (`apps/api`)

#### 1. Konfigurasi Server dan Header Keamanan (`main.ts`)
Pada berkas `apps/api/src/main.ts`, server Express memuat variabel lingkungan dari `.env`, menonaktifkan header `X-Powered-By`, menyematkan header keamanan HTTP (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`), mengatur kebijakan CORS berdasarkan `CORS_ORIGIN`, membatasi payload JSON hingga `10mb`, serta menyajikan berkas foto unggahan secara statis pada rute `/uploads`.

#### 2. Autentikasi JWT, RBAC, dan Proteksi *Brute-Force*
Keamanan akses diimplementasikan melalui modul `apps/api/src/common/auth.ts` dan `apps/api/src/modules/auth.routes.ts`:
- **Penandatanganan & Revokasi Token:** `signToken()` menerbitkan token JWT dengan masa berlaku `8h`, klaim `issuer: 'sentinel-api'`, `audience: 'sentinel-web'`, serta `jwtid` unik (`crypto.randomUUID()`). Saat pengguna keluar (`POST /api/auth/logout`), `revokeToken()` menyimpan `jti` ke penyimpan *in-memory* (`revokedTokens`) sehingga token lama langsung ditolak oleh `requireAuth`.
- **Otorisasi Peran (*RBAC*):** Fungsi *middleware* `requireRole('KOMANDAN')` membatasi akses mutasi data personel (`/api/petugas`), penghapusan laporan aktif (`DELETE /api/laporan/:id`), dan pembaruan pengaturan sistem (`PUT /api/settings`) dengan mengembalikan HTTP `403` apabila diakses oleh peran `SATPAM`.
- **Proteksi *Brute-Force* & *Timing Attack*:** Pada `POST /api/auth/login`, input divalidasi menggunakan `zod` (`loginSchema`). Sistem mencatat kegagalan login dalam jendela waktu 15 menit (`WINDOW_MS`) dengan batas 5 percobaan per kombinasi `IP:identifier` (`MAX_ACCOUNT_ATTEMPTS`) dan 20 percobaan per IP (`MAX_IP_ATTEMPTS`). Jika terlampaui, sistem memberlakukan *lockout* 5 menit (`429 Too Many Requests` + header `Retry-After`). Saat akun tidak ditemukan, `bcrypt.compare` tetap dijalankan terhadap `DUMMY_BCRYPT_HASH` guna menyamakan waktu respons.

#### 3. Unggahan Foto dan Logika Bisnis Modul Operasional
- **Unggahan Foto (`common/upload.ts`):** Menggunakan `multer.diskStorage` yang menyimpan berkas ke `apps/api/uploads` dengan penamaan unik `foto-<timestamp>-<random>.<ext>`, filter MIME ketat (`image/jpeg`, `image/png`, `image/webp`), dan batas ukuran `5 MB`.
- **Penitipan Barang (`penitipan.routes.ts`):** Membuat kode tiket otomatis (`T-025`, dst.), menolak perubahan maupun penghapusan data yang sudah berstatus `SUDAH_DIAMBIL` (`409 Conflict`), serta menyediakan endpoint `POST /api/penitipan/:id/verify-pickup` yang wajib menyertakan `signatureUrl` untuk mengubah status menjadi `SUDAH_DIAMBIL` dan merekam `pickedUpAt`.
- **Laporan, *Auto-Match*, dan BAST (`laporan.routes.ts`):**
  1. **Penguncian Detail Laporan:** Pada `PATCH /api/laporan/:id`, server memeriksa apakah permintaan mencoba mengubah field detail (`type`, `reporterName`, `phone`, `category`, `itemName`, `locationNote`, `description`). Jika ya, permintaan ditolak dengan status `403 Forbidden` karena hanya kolom `status` yang diizinkan berubah.
  2. **Algoritma *Auto-Match*:** Fungsi `buildMatchDetails()` menokenisasi teks nama barang, lokasi, dan deskripsi menjadi huruf kecil, menambahkan bonus `+25` jika `category` sama, bonus `+15` jika terdapat irisan token `locationNote`, serta menghitung skor kemiripan dasar (`matchScore`), lalu menormalkan skor pada rentang `45–98%` dan mengembalikan maksimal 4 kandidat teratas lawan jenis (`HILANG` ↔ `TEMUAN`) yang belum `SELESAI`.
  3. **Pengesahan BAST:** Endpoint `POST /api/laporan/:id/bast` mewajibkan `recipientName`, `recipientIdNo`, dan `signatureUrl`, mengubah status laporan menjadi `SELESAI`, mencatat `handedOverAt`, serta mengembalikan nomor berita acara `BAST-<reportCode>`.
- **Mutasi dan Inventaris Pos (`operations.routes.ts`):** Mencatat riwayat log mutasi shift yang terhubung ke `req.user.id`, serta mengelola daftar perlengkapan pos pada tabel `app_settings` kunci `pos_inventory` dengan validasi jumlah unit (`totalUnits >= 1`, `0 <= readyUnits <= totalUnits`).

---

### D. Implementasi *Frontend* (`apps/web`)

Antarmuka *frontend* dibangun menggunakan **Next.js App Router** dengan pemisahan grup rute `(public)` dan `(dashboard)`:

1. **Rute Publik (`apps/web/src/app/(public)`):**
   - `/` (`page.tsx`): Halaman informasi layanan keamanan, alur operasional, dan tautan ke portal mahasiswa maupun portal petugas.
   - `/portal-mahasiswa` (`portal-mahasiswa/page.tsx`): Menampilkan etalase hingga 6 barang temuan terbaru, fitur pencarian status barang secara *real-time* (`/public/track`), dan modal pengajuan laporan hilang mandiri (`FormData` + unggahan foto opsional ke `/public/report`).
   - `/login` (`login/page.tsx`): Form autentikasi Email/NRP dan kata sandi dengan tombol tampil/sembunyi sandi, pengecekan sesi otomatis (`/auth/me`), serta penanganan pesan *error* dan *lockout*.
2. **Rute Terproteksi (`apps/web/src/app/(dashboard)`):**
   - Dibungkus oleh komponen `DashboardShell.tsx` yang menyediakan *sidebar* navigasi responsif, *header* dinamis, tombol pengalih tema, dan verifikasi sesi JWT.
   - Halaman operasional meliputi `/dashboard` (kartu metrik & aktivitas terbaru), `/penitipan` (tampilan kartu/daftar, *QR Code* tiket via `QRCodeSVG`, dan modal verifikasi ambil), `/laporan` (filter jenis, penguncian form edit detail, modal *Auto-Match* beserta alasan kecocokan, dan modal pengesahan BAST), `/mutasi` (buku mutasi jaga & CRUD inventaris pos), `/petugas` (daftar personel & jadwal shift mingguan 6-hari), serta `/pengaturan` (konfigurasi instansi/aturan pos & tombol reset/simpan).
3. **Komponen Pendukung Kunci:**
   - `api.ts`: Utilitas `apiFetch` yang otomatis menyematkan token `Bearer` dari `localStorage`, menangani respons `401` dengan mengarahkan ulang ke `/login`, serta helper `getUploadUrl()` untuk menampilkan foto unggahan dari server API.
   - `SignaturePad.tsx`: Komponen kanvas HTML5 (`560x150` piksel) berbasis *Pointer Events* (`onPointerDown`, `onPointerMove`, `onPointerUp`) dengan tombol *Bersihkan* yang menghasilkan citra `image/png` dalam format *Data URL*.
   - `ThemeProvider.tsx` dan `ToastProvider.tsx`: Mengelola persistensi tema Gelap/Terang (`localStorage` kunci `sentinel_theme`) serta umpan balik notifikasi *toast*.

#### 1. Dokumentasi Tangkapan Layar Implementasi Aplikasi
Tangkapan layar berikut diambil langsung dari aplikasi **SENTINEL** yang berjalan secara lokal (`http://localhost:3000` terhubung dengan API `http://localhost:4000` dan MySQL):

`[GAMBAR_PNG: docs/implementasi/app/portal-mahasiswa.png]`
**Gambar 5.6** Implementasi Halaman Portal Layanan Mahasiswa

`[GAMBAR_PNG: docs/implementasi/app/dashboard.png]`
**Gambar 5.7** Implementasi Dashboard Operasional Petugas

`[GAMBAR_PNG: docs/implementasi/app/penitipan.png]`
**Gambar 5.8** Implementasi Modul Penitipan Barang

`[GAMBAR_PNG: docs/implementasi/app/laporan.png]`
**Gambar 5.9** Implementasi Modul Laporan Barang Hilang dan Temuan

`[GAMBAR_PNG: docs/implementasi/app/mutasi.png]`
**Gambar 5.10** Implementasi Modul Buku Mutasi Jaga dan Inventaris Pos

`[GAMBAR_PNG: docs/implementasi/app/petugas.png]`
**Gambar 5.11** Implementasi Modul Manajemen Petugas dan Jadwal Shift

`[GAMBAR_PNG: docs/implementasi/app/pengaturan.png]`
**Gambar 5.12** Implementasi Modul Pengaturan Sistem

---

### E. Konfigurasi *Build* dan *Deployment*

Untuk keperluan publikasi ke lingkungan produksi atau VPS, sistem telah dilengkapi konfigurasi kontainerisasi pada [docker-compose.prod.yml](file:///D:/Documents/UIN%20Saizu/INFA/Matkul/Pengembangan%20Perangkat%20Lunak/Sentinel/docker-compose.prod.yml) yang menjalankan tiga layanan terorkestrasi:
1. **`mysql` (`mysql:8.0`):** Menginisialisasi basis data `sentinel_db` secara otomatis dari `packages/database/schema.sql` dan menyimpan data secara persisten pada volume `mysql_data`.
2. **`api` (`apps/api/Dockerfile`):** Menggunakan citra dasar `node:22-alpine`, menginstal dependensi produksi, menjalankan `db:generate`, mengompilasi paket `@sentinel/database` dan `@sentinel/api`, serta me-mount volume persisten `api_uploads` ke `/app/apps/api/uploads` pada port `4000`.
3. **`web` (`apps/web/Dockerfile`):** Melakukan *production build* Next.js (`next build`) dan menjalankan `next start -p 3000` yang terhubung ke alamat `NEXT_PUBLIC_API_URL`.

Selain Docker Compose, aplikasi juga dapat dijalankan langsung di lingkungan Windows/Linux lokal (seperti Laragon/MySQL) maupun VPS menggunakan *process manager* PM2 di balik *reverse proxy* Nginx.
