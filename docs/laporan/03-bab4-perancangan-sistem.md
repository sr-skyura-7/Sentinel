# Draf Tahap 3 — Bab IV: Perancangan Sistem

> **Catatan Berkas Desain Terpisah:** Seluruh diagram perancangan pada bab ini telah dibuatkan berkas aslinya dalam format **Draw.io (`.drawio`)** pada `docs/desain/drawio/` (`dfd-level-0-dan-1.drawio`, `erd-cdm-dan-pdm.drawio`, dan `uml-diagrams.drawio`) serta dokumentasi teks/spesifikasinya pada `docs/desain/`. Pada tahap ekspor `.docx`, seluruh gambar diagram di bawah ini akan dirender dan disematkan langsung ke dalam dokumen laporan.

---

## BAB IV — PERANCANGAN SISTEM

### A. Perancangan Arsitektur Sistem dan Kontrak REST API

Sistem **SENTINEL** dirancang menggunakan arsitektur **Monorepo Client–Server 3-Tier** yang memisahkan lapisan antarmuka pengguna (*Presentation Layer*), lapisan logika bisnis (*Application/API Layer*), dan lapisan penyimpanan data (*Data Layer*):

1. **Lapisan Presentasi (`apps/web` — Port 3000):** Aplikasi web berbasis Next.js 15 (App Router) dan React 19 yang melayani rute publik (`/`, `/portal-mahasiswa`, `/login`) serta rute terproteksi (`/dashboard`, `/penitipan`, `/laporan`, `/mutasi`, `/petugas`, `/pengaturan`). Komunikasi ke server menggunakan utilitas `apiFetch` dengan injeksi header `Authorization: Bearer <token>`.
2. **Lapisan Aplikasi (`apps/api` — Port 4000):** Layanan REST API menggunakan Express dan TypeScript yang menangani validasi input (`zod`), otentikasi JWT (`jsonwebtoken`), otorisasi berbasis peran (`KOMANDAN` vs `SATPAM`), unggah berkas foto (`multer`), serta logika *Auto-Match* dan BAST.
3. **Lapisan Basis Data (`packages/database` — MySQL Port 3306):** Skema relasional MySQL 8.0 yang dikelola secara tipe-aman menggunakan Prisma ORM (`@prisma/client`).

#### 1. Daftar Kontrak Endpoint REST API

**Tabel 4.1** Kontrak Endpoint REST API Sistem SENTINEL

| Grup Route | Method & Path | Akses | Fungsi Utama |
| :--- | :--- | :---: | :--- |
| Health | `GET /api/health` | Publik | Pemeriksaan status API dan koneksi MySQL. |
| Auth | `POST /api/auth/login` | Publik | Login Email/NRP + proteksi *brute-force* & terbit JWT. |
| Auth | `GET /api/auth/me` | JWT | Verifikasi sesi aktif dan profil petugas. |
| Auth | `POST /api/auth/logout` | JWT | Mencabut token aktif melalui penyimpanan JTI. |
| Public | `GET /api/public/summary` | Publik | Mengambil 6 barang temuan terbaru untuk portal mahasiswa. |
| Public | `GET /api/public/track?q=` | Publik | Pencarian status penitipan dan laporan barang. |
| Public | `POST /api/public/report` | Publik | Pengajuan laporan kehilangan mandiri + foto opsional. |
| Dashboard | `GET /api/dashboard/summary` | JWT | Ringkasan metrik operasional dan aktivitas terbaru. |
| Penitipan | `GET /api/penitipan` | JWT | Daftar, filter status, pencarian, dan statistik penitipan. |
| Penitipan | `POST /api/penitipan` | JWT | Mencatat penitipan baru (`T-XXX`) + foto opsional. |
| Penitipan | `PATCH /api/penitipan/:id` | JWT | Memperbarui data/status penitipan sebelum diambil. |
| Penitipan | `POST /api/penitipan/:id/verify-pickup` | JWT | Verifikasi pengambilan barang dengan tanda tangan digital. |
| Penitipan | `DELETE /api/penitipan/:id` | JWT | Menghapus penitipan yang belum berstatus `SUDAH_DIAMBIL`. |
| Laporan | `GET /api/laporan` | JWT | Daftar, filter jenis, pencarian, dan statistik laporan. |
| Laporan | `POST /api/laporan` | JWT | Mencatat laporan `HILANG`/`TEMUAN` (`LAP-XXX`) + foto. |
| Laporan | `PATCH /api/laporan/:id` | JWT | Memperbarui `status` saja (detail isi laporan dikunci). |
| Laporan | `GET /api/laporan/:id/auto-match` | JWT | Mengembalikan maks. 4 kandidat lawan jenis beserta skor. |
| Laporan | `POST /api/laporan/:id/bast` | JWT | Mengesahkan BAST (`BAST-LAP-XXX`) dengan TTD digital. |
| Laporan | `DELETE /api/laporan/:id` | `KOMANDAN` | Menghapus laporan aktif yang belum `SELESAI`. |
| Mutasi | `GET /api/mutasi` & `POST /api/mutasi` | JWT | Melihat riwayat dan mencatat log mutasi shift. |
| Inventaris | `GET/POST/PATCH/DELETE /api/mutasi/inventory` | JWT | Pengelolaan CRUD perlengkapan pos (`pos_inventory`). |
| Petugas | `GET /api/petugas` | JWT | Melihat daftar personel pos dan regu shift. |
| Petugas | `POST/PATCH/DELETE /api/petugas` | `KOMANDAN` | Menambah, memperbarui, dan menghapus data petugas. |
| Settings | `GET /api/settings` & `PUT /api/settings` | JWT / `KOMANDAN` | Membaca dan menyimpan konfigurasi umum (`general`). |

---

### B. Data Flow Diagram (DFD) Level 0 dan Level 1

#### 1. DFD Level 0 (*Context Diagram*)
DFD Level 0 merepresentasikan aliran data antara tiga entitas eksternal (**Mahasiswa/Publik**, **Petugas `SATPAM`**, dan **Komandan `KOMANDAN`**) dengan sistem **SENTINEL** sebagai satu proses terpusat (`0.0`).

`[RENDER_GAMBAR: dfd-level-0 | Sumber: docs/desain/drawio/dfd-level-0-dan-1.drawio (Tab 1)]`
**Gambar 4.1** DFD Level 0 (*Context Diagram*) Sistem Informasi SENTINEL

#### 2. DFD Level 1
DFD Level 1 mendekomposisi sistem menjadi **6 proses fungsional** (`1.0 Autentikasi & Manajemen Sesi`, `2.0 Portal Publik & Pelacakan Barang`, `3.0 Manajemen Penitipan Barang`, `4.0 Laporan, Auto-Match & Pengesahan BAST`, `5.0 Log Mutasi Shift & Inventaris Pos`, dan `6.0 Manajemen Petugas & Pengaturan`) yang berinteraksi dengan **5 *data store*** (`D1: officers`, `D2: custody_items`, `D3: item_reports`, `D4: mutation_logs`, `D5: app_settings`).

`[RENDER_GAMBAR: dfd-level-1 | Sumber: docs/desain/drawio/dfd-level-0-dan-1.drawio (Tab 2)]`
**Gambar 4.2** DFD Level 1 Sistem Informasi SENTINEL

---

### C. Pemodelan UML (*Unified Modeling Language*)

Pemodelan berorientasi objek dan perilaku sistem SENTINEL disusun menggunakan lima jenis diagram UML (file sumber tersedia pada `docs/desain/drawio/uml-diagrams.drawio`):

#### 1. Use Case Diagram
Diagram *use case* memetakan 14 *use case* utama (`UC-01` s.d. `UC-14`) untuk aktor Mahasiswa/Publik, `SATPAM`, dan `KOMANDAN` (dengan relasi pewarisan peran `KOMANDAN` mewarisi kemampuan `SATPAM`).

`[RENDER_GAMBAR: uml-usecase | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 1)]`
**Gambar 4.3** *Use Case Diagram* Sistem Informasi SENTINEL

#### 2. Activity Diagram
Diagram aktivitas menggambarkan alur kerja bercabang untuk (a) pencatatan dan verifikasi pengambilan penitipan barang serta (b) pelaporan hilang/temuan, proses *Auto-Match*, hingga pengesahan BAST.

`[RENDER_GAMBAR: uml-activity | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 2)]`
**Gambar 4.4** *Activity Diagram* Penitipan Barang dan Pelaporan/Auto-Match/BAST

#### 3. Sequence Diagram
Diagram sekuens menggambarkan interaksi antar-komponen (*Actor → Next.js Web → Express API → MySQL*) secara kronologis pada proses login dengan proteksi *lockout* dan proses *Auto-Match* hingga pengesahan BAST.

`[RENDER_GAMBAR: uml-seq-login | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 3)]`
**Gambar 4.5** *Sequence Diagram* Login Petugas dan Proteksi *Brute-Force*

`[RENDER_GAMBAR: uml-seq-bast | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 4)]`
**Gambar 4.6** *Sequence Diagram* *Auto-Match* dan Pengesahan BAST

#### 4. Class Diagram
Diagram kelas menggambarkan struktur kelas domain (`Officer`, `CustodyItem`, `ItemReport`, `MutationLog`, `AppSetting`) beserta relasinya dengan kelas layanan (`AuthMiddleware`, `LaporanService`).

`[RENDER_GAMBAR: uml-class | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 5)]`
**Gambar 4.7** *Class Diagram* Entitas Domain dan Layanan Backend SENTINEL

#### 5. State Machine Diagram
Diagram transisi status memodelkan perubahan status valid dan kondisi penguncian arsip akhir pada `CustodyStatus` (`DITITIPKAN` → `SIAP_DIAMBIL` → `SUDAH_DIAMBIL`) dan `ReportStatus` (`MENUNGGU` / `DITEMUKAN` → `DIPROSES` → `SELESAI`).

`[RENDER_GAMBAR: uml-state | Sumber: docs/desain/drawio/uml-diagrams.drawio (Tab 6)]`
**Gambar 4.8** *State Machine Diagram* Status Penitipan dan Laporan Barang

---

### D. Perancangan Basis Data (ERD: CDM, PDM, dan Kamus Data)

Basis data **SENTINEL** dibangun menggunakan **MySQL 8.0** (*engine* `InnoDB`, *charset* `utf8mb4_unicode_ci`) dengan 5 tabel inti. Spesifikasi kamus data lengkap kelima tabel tercantum pada `docs/desain/02-erd-cdm-dan-pdm.md`.

#### 1. Conceptual Data Model (CDM)
CDM memodelkan lima entitas konseptual (`OFFICER`, `CUSTODY_ITEM`, `ITEM_REPORT`, `MUTATION_LOG`, dan `APP_SETTING`) dengan relasi `OFFICER` `1` ke `0..N` terhadap `CUSTODY_ITEM` (mencatat) dan `MUTATION_LOG` (melaporkan).

`[RENDER_GAMBAR: erd-cdm | Sumber: docs/desain/drawio/erd-cdm-dan-pdm.drawio (Tab 1)]`
**Gambar 4.9** *Conceptual Data Model* (CDM) Basis Data SENTINEL

#### 2. Physical Data Model (PDM)
PDM memetakan setiap entitas CDM menjadi tabel fisik (`officers`, `custody_items`, `item_reports`, `mutation_logs`, `app_settings`) lengkap dengan tipe data SQL (`INT`, `VARCHAR`, `TEXT`, `ENUM`, `DATETIME(3)`, `JSON`), `PRIMARY KEY`, `UNIQUE`, dan `FOREIGN KEY` dengan aksi `ON DELETE SET NULL`.

`[RENDER_GAMBAR: erd-pdm | Sumber: docs/desain/drawio/erd-cdm-dan-pdm.drawio (Tab 2)]`
**Gambar 4.10** *Physical Data Model* (PDM) Basis Data MySQL SENTINEL

---

### E. Perancangan Antarmuka (*Wireframe* dan *Mockup*)

Perancangan antarmuka SENTINEL diekspor langsung dari berkas desain resmi Figma (*SENTINEL — Sistem Keamanan & Layanan Satpam*) yang memisahkan halaman `01 Wireframe` (*low-fidelity*) dan `02 Mockup` (*high-fidelity*, termasuk dukungan *Dark Mode* & *Light Mode*). Seluruh aset PNG tersimpan pada `docs/desain/figma/wireframe/` dan `docs/desain/figma/mockup/`.

#### 1. *Wireframe* (*Low-Fidelity Layout*)
Merancang kerangka tata letak fungsional untuk area publik, autentikasi, navigasi dashboard, hingga overlay aksi khusus:

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Landing-page@1.5x.png]`
**Gambar 4.11** *Wireframe* Halaman Beranda (*Landing Page*) SENTINEL

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Portal-Layanan-Mahasiswa@1.5x.png]`
**Gambar 4.12** *Wireframe* Portal Layanan Mahasiswa

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Login@1.5x.png]`
**Gambar 4.13** *Wireframe* Halaman Login Petugas

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Dashboard-List-View@1.5x.png]`
**Gambar 4.14** *Wireframe* Dashboard Ringkasan Keamanan

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Penitipan-barang-List-View@1.5x.png]`
**Gambar 4.15** *Wireframe* Halaman Penitipan Barang

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Laporan-barang-List-View@1.5x.png]`
**Gambar 4.16** *Wireframe* Halaman Laporan Hilang & Temuan

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Buku-Mutasi-Jaga@1.5x.png]`
**Gambar 4.17** *Wireframe* Buku Mutasi Jaga & Inventaris Pos

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Manajemen-Petugas-Shift@1.5x.png]`
**Gambar 4.18** *Wireframe* Manajemen Petugas & Jadwal Shift

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Pengaturan-Sistem@1.5x.png]`
**Gambar 4.19** *Wireframe* Halaman Pengaturan Sistem

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Overlay-Verifikasi-Pengambilan-TTD@1.5x.png]`
**Gambar 4.20** *Wireframe* Overlay Verifikasi Pengambilan & Tanda Tangan Digital

`[GAMBAR_PNG: docs/desain/figma/wireframe/Wireframe-Overlay-Auto-Match-Barang@1.5x.png]`
**Gambar 4.21** *Wireframe* Overlay *Auto-Match* Barang Hilang & Temu

#### 2. *Mockup* (*High-Fidelity UI*)
Menetapkan palet warna dan token desain untuk dua tema (*Dark Mode* berlatar `#0B1120` dan *Light Mode* berlatar `#F8FAFC`, aksen utama `#2563EB`), tipografi *Inter*, lencana status semantik, komponen *QR Code* tiket, kanvas tanda tangan berbasis *mouse/touch*, serta panel skor kandidat *Auto-Match*:

`[GAMBAR_PNG: docs/desain/figma/mockup/Landing-page-SENTINEL-Dark@1.5x.png]`
**Gambar 4.22** *Mockup* Halaman Beranda (*Landing Page*) SENTINEL

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Portal-Layanan-Mahasiswa-Dark@1.5x.png]`
**Gambar 4.23** *Mockup* Portal Layanan Mahasiswa

`[GAMBAR_PNG: docs/desain/figma/mockup/Login-SENTINEL-Dark@1.5x.png]`
**Gambar 4.24** *Mockup* Halaman Login Petugas

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Ringkasan-keamanan-Dark@1.5x.png]`
**Gambar 4.25** *Mockup* Dashboard Ringkasan Keamanan (*Dark Mode*)

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Ringkasan-keamanan-Light@1.5x.png]`
**Gambar 4.26** *Mockup* Dashboard Ringkasan Keamanan (*Light Mode*)

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Penitipan-barang-Card-View@1.5x.png]`
**Gambar 4.27** *Mockup* Halaman Penitipan Barang

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Laporan-barang-Card-View@1.5x.png]`
**Gambar 4.28** *Mockup* Halaman Laporan Hilang & Temuan

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Buku-Mutasi-Jaga-Dark@1.5x.png]`
**Gambar 4.29** *Mockup* Buku Mutasi Jaga & Inventaris Pos

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Manajemen-Petugas-Shift-Dark@1.5x.png]`
**Gambar 4.30** *Mockup* Manajemen Petugas & Jadwal Shift

`[GAMBAR_PNG: docs/desain/figma/mockup/SENTINEL-Pengaturan-Sistem-Dark@1.5x.png]`
**Gambar 4.31** *Mockup* Pengaturan Sistem

`[GAMBAR_PNG: docs/desain/figma/mockup/Overlay-Tiket-Digital-QR@1.5x.png]`
**Gambar 4.32** *Mockup* Overlay Tiket Digital QR Code

`[GAMBAR_PNG: docs/desain/figma/mockup/Overlay-Verifikasi-Pengambilan-TTD@1.5x.png]`
**Gambar 4.33** *Mockup* Overlay Verifikasi Pengambilan & Tanda Tangan Digital

`[GAMBAR_PNG: docs/desain/figma/mockup/Overlay-Auto-Match-Barang-Hilang-Temu@1.5x.png]`
**Gambar 4.34** *Mockup* Overlay *Auto-Match* Barang Hilang & Temuan

`[GAMBAR_PNG: docs/desain/figma/mockup/Overlay-Berita-Acara-Serah-Terima-BAST@1.5x.png]`
**Gambar 4.35** *Mockup* Overlay Berita Acara Serah Terima (BAST)
