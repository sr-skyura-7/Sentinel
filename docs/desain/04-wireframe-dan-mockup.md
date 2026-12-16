# Dokumen Desain Terpisah — Wireframe dan Mockup Antarmuka
**Sistem:** SENTINEL (Mengacu pada implementasi aktual `apps/web/src/app` dan `apps/web/src/app/globals.css`)

---

## 1. Sistem Desain Visual (*Design Tokens*) untuk Mockup (*High-Fidelity*)

Berdasarkan `apps/web/src/app/globals.css`, antarmuka SENTINEL dirancang dengan dua mode tema (**Dark Mode** dan **Light Mode**) serta tipografi modern (`Inter`):

| Elemen Desain | *Dark Mode* (`html.dark`) | *Light Mode* (`html.light`) | Keterangan Penggunaan |
| :--- | :--- | :--- | :--- |
| Latar Halaman (`--bg-page`) | `#0B1120` (+ gradien biru/cyan halus) | `#F8FAFC` (+ gradien biru lembut) | Latar utama halaman publik dan konten dashboard. |
| Latar Sidebar (`--bg-sidebar`) | `#0F172A` (`#132043` → `#080D1B`) | `#0F1D4C` (`#1E3A8A` → `#091334`) | Navigasi samping tetap pada area petugas (`DashboardShell`). |
| Kartu / Panel (`--bg-card`) | `#131C2E` | `#FFFFFF` | Kontainer metrik, tabel, daftar, dan modal. |
| Aksen Utama (`--accent-primary`) | `#2563EB` (*Blue 600*) | `#2563EB` (*Blue 600*) | Tombol aksi utama (*Login*, *Simpan*, *Sahkan BAST*). |
| Aksen Sekunder (`--accent-sky`) | `#0EA5E9` (*Sky 500*) | `#0284C7` (*Sky 600*) | Lencana info, tautan sorotan, dan indikator aktif. |
| Teks Utama (`--text-primary`) | `#F1F5F9` | `#0F172A` | Judul halaman, nilai metrik, dan isi data utama. |

---

## 2. Wireframe (*Low-Fidelity Layout*) Halaman Utama

### 2.1 Wireframe — Landing Page (`/`) & Portal Mahasiswa (`/portal-mahasiswa`)
```text
+-----------------------------------------------------------------------+
| [Logo SENTINEL]     Layanan | Alur | Pos Utama     [Tema][Mhs][Login] |
+-----------------------------------------------------------------------+
|  [Badge: PROTOKOL PENGAMANAN DIGITAL]     |  +---------------------+  |
|  Judul Hero: Pelayanan Keamanan Kampus    |  | LIVE TELEMETRY HUB  |  |
|  Deskripsi Singkat Layanan Pos Utama      |  | [Pos] [100%] [3 Shf]|  |
|  [Masuk Portal Petugas] [Portal Mhs]      |  | Ringkasan Layanan   |  |
+-----------------------------------------------------------------------+
|  PORTAL MAHASISWA (/portal-mahasiswa):                                |
|  [Input Pencarian Kode Tiket / Nama Barang / Lokasi ........] [Cari]  |
|  +-----------------------+  +-----------------------+                 |
|  | Etalase Temuan (1..6) |  | Form Lapor Hilang (+) |                 |
|  | [LAP-019] [LAP-018]   |  | Nama, HP, Kategori,   |                 |
|  | Lokasi & Status       |  | Lokasi, Deskripsi,Foto|                 |
|  +-----------------------+  +-----------------------+                 |
+-----------------------------------------------------------------------+
```

### 2.2 Wireframe — Halaman Login Petugas (`/login`)
```text
+-----------------------------------+-----------------------------------+
|  PANEL BRAND (Kiri - Desktop)     |  KARTU LOGIN (Kanan)      [Tema]  |
|  [Logo SENTINEL]                  |  Selamat datang                   |
|  Judul: Keamanan Kampus, Lebih    |  [Alert Error / Lockout 429]      |
|  Terkoordinasi & Tangguh          |  Email / NRP Petugas              |
|                                   |  [_____________________________]  |
|  [Box: SISTEM AKTIF & TERENKRIPSI]|  Kata Sandi                 [Eye] |
|  Versi & Modul Utama              |  [_____________________________]  |
|                                   |  [     Masuk ke Dashboard     ]   |
+-----------------------------------+-----------------------------------+
```

### 2.3 Wireframe — Kerangka Dashboard Petugas (`DashboardShell` untuk 6 Halaman)
```text
+--------------------+--------------------------------------------------+
| SIDEBAR KIRI       | HEADER ATAS: Judul Halaman         [Tema] [Profil]|
| [Logo SENTINEL]    +--------------------------------------------------+
|                    | KONTEN UTAMA (berubah sesuai rute):              |
| > Dashboard        |                                                  |
| > Penitipan Barang | - /dashboard : 4 Kartu Metrik + Aktivitas Terbaru|
| > Laporan Barang   | - /penitipan : Filter Status + Tabel/Kartu +     |
| > Buku Mutasi      |   Modal Tambah/QR Code/Verifikasi TTD Digital    |
| > Data Petugas     | - /laporan   : Filter HILANG/TEMUAN + Detail     |
| > Pengaturan       |   terkunci + Modal Auto-Match + Modal BAST TTD   |
|                    | - /mutasi    : Log Mutasi Shift + Tabel CRUD     |
| [Kembali ke Home]  |   Inventaris Pos                                 |
| [Keluar / Logout]  | - /petugas   : Kartu/Tabel Personel + Jadwal     |
|                    |   Shift Mingguan + Aksi CRUD (khusus KOMANDAN)   |
|                    | - /pengaturan: Form Aturan Pos + Toggle Otomasi  |
+--------------------+--------------------------------------------------+
```

### 2.4 Wireframe — Modal Verifikasi Pengambilan / Pengesahan BAST (`SignaturePad`)
```text
+-----------------------------------------------+
| Pengesahan Serah Terima / BAST            [X] |
+-----------------------------------------------+
| Kode Referensi : T-024 / LAP-019              |
| Nama Penerima  : [__________________________] |
| No. Identitas  : [__________________________] |
|                                               |
| Tanda Tangan Digital:                         |
| +-------------------------------------------+ |
| |        (Area Kanvas Tanda Tangan)         | |
| +-------------------------------------------+ |
| [Bersihkan Kanvas]                            |
|                                               |
|                  [Batal]  [Sahkan & Simpan]   |
+-----------------------------------------------+
```

---

## 3. Spesifikasi Mockup (*High-Fidelity UI*)

1. **Komponen Navigasi & Identitas Visual (`DashboardShell`):**
   - Sidebar menggunakan gradien biru gelap konsisten baik di *Light Mode* maupun *Dark Mode* dengan ikon SVG kustom (outline saat tidak aktif, filled terpisah saat aktif).
   - Header menampilkan judul halaman dinamis, tombol pengalih tema (*Sun/Moon*), serta informasi petugas login (`fullName`, `role`, dan `postName`).
2. **Kartu Metrik & Lencana Status (`Primitives.tsx`):**
   - Setiap status menggunakan *StatusBadge* berwarna semantik: `DITITIPKAN` / `MENUNGGU` (kuning/amber), `SIAP_DIAMBIL` / `DITEMUKAN` / `DIPROSES` (biru/sky), dan `SUDAH_DIAMBIL` / `SELESAI` / `AKTIF` (hijau/emerald), serta `CUTI` (abu-abu/merah).
3. **Komponen Interaktif Khusus:**
   - **Tiket QR Code (`/penitipan`):** Modal detail penitipan menampilkan `QRCodeSVG` dari pustaka `qrcode.react` yang merepresentasikan kode tiket `T-XXX` dan identitas penitip.
   - **Kanvas Tanda Tangan (`SignaturePad.tsx`):** Mendukung input *mouse* dan *touchscreen*, menghasilkan data gambar *base64* (`data:image/png;base64,...`) yang langsung disimpan ke kolom `signature_url`.
   - **Panel *Auto-Match* (`/laporan`):** Menampilkan daftar kandidat maksimal 4 barang dengan *progress/score badge* persentase (45%–98%) dan *tag* alasan kecocokan (`Kategori`, `Lokasi: ...`, kata kunci barang).
