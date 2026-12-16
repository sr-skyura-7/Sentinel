# Draf Tahap 2 — Bab III: Spesifikasi Kebutuhan Perangkat Lunak (SRS) dan Matriks Ketertelusuran

---

## BAB III — SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SRS)

### A. Deskripsi Umum Sistem dan Karakteristik Pengguna

Sistem **SENTINEL** merupakan aplikasi web berbasis arsitektur *client–server* yang terdiri atas antarmuka *frontend* (`apps/web` pada port `3000`), layanan REST API *backend* (`apps/api` pada port `4000`), serta basis data relasional MySQL yang diakses melalui Prisma ORM (`packages/database`). Sistem dirancang untuk melayani tiga kategori aktor utama dengan tingkat otorisasi berbeda:

**Tabel 3.1** Karakteristik Aktor dan Hak Akses Sistem SENTINEL

| No | Aktor / Peran | Autentikasi | Deskripsi & Hak Akses Utama |
| :-: | :--- | :---: | :--- |
| 1 | **Mahasiswa / Publik** | Tidak perlu login | Mengakses halaman beranda (`/`), melihat barang temuan terbaru, mencari status barang titipan maupun laporan hilang/temuan pada `/portal-mahasiswa`, serta mengirimkan laporan kehilangan mandiri beserta foto barang. |
| 2 | **Petugas (`SATPAM`)** | Login JWT (Email / NRP) | Mengakses seluruh modul operasional harian: Dashboard (`/dashboard`), Penitipan Barang & verifikasi pengambilan (`/penitipan`), Laporan Hilang/Temuan, *Auto-Match*, & pengesahan BAST (`/laporan`), Log Mutasi & Inventaris Pos (`/mutasi`), melihat daftar petugas (`/petugas`), melihat pengaturan (`/pengaturan`), serta mengganti tema tampilan. |
| 3 | **Komandan (`KOMANDAN`)** | Login JWT (Email / NRP) | Memiliki seluruh hak akses `SATPAM` ditambah hak administratif eksklusif: menambah, mengubah, dan menghapus data petugas (`/api/petugas`), menghapus laporan aktif yang belum selesai (`DELETE /api/laporan/:id`), serta mengubah dan menyimpan pengaturan sistem (`PUT /api/settings`). |

---

### B. Kebutuhan Fungsional (*Functional Requirements*)

Berdasarkan hasil analisis studi kasus pada Bab I dan prioritas *sprint* pada Bab II, kebutuhan fungsional sistem **SENTINEL** dirinci ke dalam tujuh kelompok fitur utama berikut:

#### 1. Autentikasi dan Manajemen Sesi (`FR-01`)
- **`FR-01.1` Login Petugas:** Sistem menyediakan halaman `/login` dan endpoint `POST /api/auth/login` yang menerima kredensial berupa `identifier` (Email atau NRP/`employeeCode`) dan `password`, serta mengembalikan token JWT dan profil petugas apabila valid.
- **`FR-01.2` Validasi Status Keaktifan Akun:** Sistem menolak proses login petugas berstatus `CUTI` dengan kode status `403 Forbidden` dan pesan penolakan yang jelas.
- **`FR-01.3` Verifikasi Sesi Aktif:** Sistem menyediakan endpoint `GET /api/auth/me` untuk memverifikasi keabsahan token JWT serta memastikan akun petugas masih berstatus `AKTIF`.
- **`FR-01.4` Keluar Sistem (*Logout*):** Sistem menyediakan endpoint `POST /api/auth/logout` yang mencabut token aktif berdasarkan *JWT ID* (`jti`) sehingga token tersebut tidak dapat digunakan kembali.

#### 2. Portal Publik dan Layanan Mahasiswa (`FR-02`)
- **`FR-02.1` Halaman Informasi Utama:** Sistem menyediakan *landing page* (`/`) yang menampilkan ringkasan layanan keamanan kampus, alur kerja layanan, informasi Pos Utama, dan tautan navigasi menuju portal mahasiswa maupun login petugas.
- **`FR-02.2` Etalase Barang Temuan (*Showcase*):** Melalui `GET /api/public/summary`, portal mahasiswa (`/portal-mahasiswa`) menampilkan maksimal 6 laporan bertipe `TEMUAN` terbaru yang berstatus `DITEMUKAN` atau `DIPROSES`.
- **`FR-02.3` Pelacakan Status Barang:** Melalui `GET /api/public/track?q=...`, publik dapat mencari status penitipan barang (berdasarkan `ticketCode`, `itemName`, atau `ownerName`) dan laporan barang (berdasarkan `reportCode`, `itemName`, atau `locationNote`).
- **`FR-02.4` Pengajuan Laporan Hilang Mandiri:** Melalui `POST /api/public/report`, mahasiswa dapat mengisi formulir laporan kehilangan (`reporterName`, `phone`, `category`, `itemName`, `locationNote`, `description`, serta unggahan foto opsional) dan memperoleh kode laporan otomatis berformat `LAP-XXX` dengan status awal `MENUNGGU`.

#### 3. Dashboard Operasional Petugas (`FR-03`)
- **`FR-03.1` Ringkasan Metrik Keamanan:** Melalui `GET /api/dashboard/summary`, halaman `/dashboard` menampilkan metrik *real-time* meliputi jumlah petugas aktif, total layanan (penitipan + laporan), jumlah penitipan aktif (`DITITIPKAN` dan `SIAP_DIAMBIL`), penitipan siap diambil, laporan terbuka, serta laporan yang sedang diproses.
- **`FR-03.2` Aktivitas Terbaru & Aksi Cepat:** Dashboard menampilkan daftar penitipan terbaru dan laporan terbaru beserta modal detail transaksi untuk peninjauan cepat oleh petugas jaga.

#### 4. Manajemen Penitipan Barang (`FR-04`)
- **`FR-04.1` Daftar, Filter, dan Pencarian Penitipan:** Melalui `GET /api/penitipan`, petugas dapat melihat seluruh data penitipan, statistik per status (`DITITIPKAN`, `SIAP_DIAMBIL`, `SUDAH_DIAMBIL`), memfilter berdasarkan status, serta mencari berdasarkan `ticketCode`, `itemName`, `ownerName`, atau `identityNumber`.
- **`FR-04.2` Pencatatan Penitipan Baru:** Melalui `POST /api/penitipan`, petugas dapat mencatat barang titipan baru (nama penitip, nomor identitas, telepon, kategori, nama barang, kode rak/pos, catatan kondisi, dan foto opsional) dan sistem menghasilkan kode tiket otomatis berformat `T-XXX` serta mengaitkannya dengan ID petugas pencatat (`officerId`).
- **`FR-04.3` Pembuatan *QR Code* Tiket:** Antarmuka `/penitipan` menghasilkan *QR Code* unik untuk setiap tiket penitipan menggunakan komponen `qrcode.react` guna mempermudah identifikasi saat pengambilan.
- **`FR-04.4` Pembaruan & Penghapusan Penitipan Aktif:** Petugas dapat memperbarui data/status penitipan (`PATCH /api/penitipan/:id`) atau menghapus data penitipan (`DELETE /api/penitipan/:id`) selama statusnya belum `SUDAH_DIAMBIL`.
- **`FR-04.5` Verifikasi Pengambilan dengan Tanda Tangan Digital:** Melalui `POST /api/penitipan/:id/verify-pickup`, pengambilan barang disahkan dengan merekam tanda tangan digital dari kanvas (`SignaturePad`), mengubah status menjadi `SUDAH_DIAMBIL`, dan mencatat waktu pengambilan (`pickedUpAt`).

#### 5. Laporan Hilang & Temuan, *Auto-Match*, dan BAST (`FR-05`)
- **`FR-05.1` Daftar, Filter, dan Pencarian Laporan:** Melalui `GET /api/laporan`, petugas dapat melihat statistik laporan (`open`, `found`, `claimed`), memfilter berdasarkan jenis (`HILANG`/`TEMUAN`), serta mencari berdasarkan `reportCode`, `itemName`, `reporterName`, atau `locationNote`.
- **`FR-05.2` Pencatatan Laporan oleh Petugas:** Melalui `POST /api/laporan`, petugas dapat mencatat laporan `HILANG` (status awal bawaan `MENUNGGU`) maupun `TEMUAN` (status awal bawaan `DITEMUKAN`) beserta foto opsional dan kode otomatis `LAP-XXX`.
- **`FR-05.3` Penguncian Detail Laporan & Pembaruan Status:** Melalui `PATCH /api/laporan/:id`, sistem hanya mengizinkan perubahan kolom `status` (`MENUNGGU`, `DITEMUKAN`, `DIPROSES`, `SELESAI`) selama laporan belum berstatus `SELESAI`, serta menolak pengubahan detail isi laporan yang sudah tercatat demi menjaga integritas bukti.
- **`FR-05.4` Pencocokan Otomatis (*Auto-Match*):** Melalui `GET /api/laporan/:id/auto-match`, sistem membandingkan laporan sumber dengan kandidat lawan jenisnya (`HILANG` ↔ `TEMUAN`) yang belum `SELESAI`, menghitung skor kecocokan (rentang 45–98%) berdasarkan kesamaan kategori (+25), token lokasi (+15), dan kemiripan teks nama/deskripsi barang, lalu menampilkan hingga 4 kandidat teratas beserta alasan kecocokannya.
- **`FR-05.5` Pengesahan Berita Acara Serah Terima (BAST):** Melalui `POST /api/laporan/:id/bast`, petugas mengisi identitas penerima (`recipientName`, `recipientIdNo`) dan tanda tangan digital (`signatureUrl`), sehingga sistem mengubah status laporan menjadi `SELESAI`, mencatat `handedOverAt`, dan menerbitkan nomor `BAST-LAP-XXX`.
- **`FR-05.6` Penghapusan Laporan Aktif Khusus Komandan:** Endpoint `DELETE /api/laporan/:id` hanya mengizinkan `KOMANDAN` menghapus laporan yang statusnya belum `SELESAI`.

#### 6. Buku Mutasi Shift dan Inventaris Pos (`FR-06`)
- **`FR-06.1` Pencatatan & Riwayat Log Mutasi Shift:** Melalui `GET /api/mutasi` dan `POST /api/mutasi`, petugas dapat melihat riwayat buku mutasi jaga secara kronologis terbalik dan mencatat kegiatan mutasi baru (shift, label status, judul kegiatan, catatan) yang otomatis terhubung ke akun petugas pencatat.
- **`FR-06.2` Manajemen Inventaris Perlengkapan Pos:** Melalui endpoint `GET /api/mutasi/inventory`, `POST /api/mutasi/inventory`, `PATCH /api/mutasi/inventory/:id`, dan `DELETE /api/mutasi/inventory/:id`, petugas dapat memantau, menambah, memperbarui, dan menghapus daftar perlengkapan pos (disimpan dalam `app_settings` kunci `pos_inventory`) dengan validasi `totalUnits >= 1` dan `0 <= readyUnits <= totalUnits`.

#### 7. Manajemen Petugas dan Pengaturan Sistem (`FR-07`)
- **`FR-07.1` Pemantauan Data & Jadwal Shift Petugas:** Melalui `GET /api/petugas` dan halaman `/petugas`, petugas dapat melihat daftar seluruh personel pos beserta jadwal shift mingguannya.
- **`FR-07.2` Pengelolaan Personel Khusus Komandan:** Melalui `POST /api/petugas`, `PATCH /api/petugas/:id`, dan `DELETE /api/petugas/:id`, hanya `KOMANDAN` yang dapat menambah akun petugas baru (dengan *password hash* `bcryptjs`), memperbarui peran/regu/pos/status cuti, atau menghapus akun petugas.
- **`FR-07.3` Pengaturan Aplikasi & Preferensi Tema:** Melalui `GET /api/settings` dan `PUT /api/settings`, `KOMANDAN` dapat menyimpan konfigurasi instansi, label pos aktif, format tiket, dan aturan operasional (`app_settings` kunci `general`), sementara seluruh pengguna dapat beralih antara mode terang (*Light*) dan mode gelap (*Dark*).

---

### C. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

**Tabel 3.2** Spesifikasi Kebutuhan Non-Fungsional (*NFR*)

| ID | Kategori | Spesifikasi Kebutuhan Non-Fungsional |
| :---: | :--- | :--- |
| **`NFR-01`** | Keamanan Autentikasi | Kata sandi petugas wajib di-hash menggunakan `bcryptjs`; proses login wajib melakukan pembandingan *hash* waktu konstan (*dummy hash* saat akun tidak ditemukan). Token JWT berlaku 8 jam dengan klaim `issuer: 'sentinel-api'` dan `audience: 'sentinel-web'`, serta mendukung pembatalan sesi melalui penyimpan JTI saat logout. |
| **`NFR-02`** | Proteksi *Brute-Force* | Endpoint login membatasi kegagalan maksimal 5 kali per kombinasi `IP:identifier` dan 20 kali per `IP` dalam jendela 15 menit. Pelanggaran memicu *lockout* selama 5 menit dengan respons HTTP `429 Too Many Requests` dan header `Retry-After`. |
| **`NFR-03`** | Otorisasi Berbasis Peran (RBAC) | Seluruh endpoint privat wajib melewati middleware `requireAuth`, sedangkan endpoint sensitif (`POST/PATCH/DELETE /api/petugas`, `DELETE /api/laporan/:id`, `PUT /api/settings`) wajib dilindungi `requireRole('KOMANDAN')` dan mengembalikan `403 Forbidden` jika diakses oleh `SATPAM`. |
| **`NFR-04`** | Validasi Input & Berkas | Input login divalidasi dengan `zod`; parameter ID rute divalidasi sebagai bilangan bulat positif (`parsePositiveIntId`); unggahan foto dibatasi hanya format `image/jpeg`, `image/png`, `image/webp` dengan ukuran maksimal 5 MB. |
| **`NFR-05`** | Integritas & Imutabilitas Arsip | Detail isi laporan yang sudah tercatat dilarang diubah (`403 Forbidden` pada `PATCH /api/laporan/:id`), dan transaksi yang sudah final (`SUDAH_DIAMBIL` pada penitipan serta `SELESAI` pada laporan) dilarang diubah atau dihapus (`409 Conflict`). |
| **`NFR-06`** | Keamanan HTTP & CORS | Server API menonaktifkan header `X-Powered-By`, menyematkan header `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, dan `Referrer-Policy: strict-origin-when-cross-origin`, serta membatasi akses lintas asal melalui konfigurasi `CORS_ORIGIN`. |
| **`NFR-07`** | Usabilitas & Responsivitas | Antarmuka web responsif untuk layar desktop maupun perangkat seluler, mendukung *Light/Dark Mode*, menyediakan umpan balik status melalui *toast notification*, serta menyediakan kanvas tanda tangan digital untuk verifikasi serah terima. |

---

### D. Matriks Ketertelusuran Kebutuhan (*Requirements Traceability Matrix / RTM*)

Tabel berikut memastikan keterkaitan (*traceability*) menyeluruh dari temuan studi kasus dan risiko manajemen proyek (Bab I & II), ke butir kebutuhan SRS (Bab III), rancangan/modul sistem (Bab IV & V), hingga skenario *test case* yang akan diuji pada Bab VI dan Dokumen Test Case terpisah:

**Tabel 3.3** *Requirements Traceability Matrix* (RTM) Sistem SENTINEL

| ID Kebutuhan | Sumber Studi Kasus / Risiko | Modul & Implementasi Utama | Target Pemodelan (Bab IV) | ID *Test Case* (Bab VI) |
| :--- | :--- | :--- | :--- | :--- |
| **`FR-01` (`NFR-01`, `NFR-02`)** | Pengawasan akses petugas pos & Risiko `R-02`, `R-03` | `/login`, `auth.routes.ts`, `common/auth.ts` | DFD Proc 1.0, *Sequence Login*, `officers` | `TC-AUTH-01` s.d. `TC-AUTH-08` |
| **`FR-02`** | Tidak adanya portal mandiri & informasi temuan untuk mahasiswa | `/`, `/portal-mahasiswa`, `public.routes.ts` | DFD Proc 2.0, *Use Case Publik*, `item_reports` | `TC-PUB-01` s.d. `TC-PUB-06` |
| **`FR-03`** | Kebutuhan pantauan operasional pos lintas shift secara cepat | `/dashboard`, `dashboard.routes.ts` | DFD Proc 3.0/4.0 (Agregasi), `custody_items` & `item_reports` | `TC-DASH-01` s.d. `TC-DASH-02` |
| **`FR-04` (`NFR-04`, `NFR-05`)** | Pencatatan penitipan manual rawan tertukar & tanpa bukti ambil | `/penitipan`, `penitipan.routes.ts`, `SignaturePad.tsx`, `qrcode.react` | DFD Proc 3.0, *Activity Penitipan*, `custody_items` | `TC-PEN-01` s.d. `TC-PEN-09` |
| **`FR-05` (`NFR-03`, `NFR-04`, `NFR-05`)** | Lambatnya pencocokan hilang/temuan & integritas BAST (`R-04`) | `/laporan`, `laporan.routes.ts`, `SignaturePad.tsx` | DFD Proc 4.0, *Activity & Sequence BAST*, `item_reports` | `TC-LAP-01` s.d. `TC-LAP-11` |
| **`FR-06`** | Catatan buku mutasi & inventaris pos terputus antar-shift | `/mutasi`, `operations.routes.ts` (`mutasiRouter`) | DFD Proc 5.0, `mutation_logs` & `app_settings` | `TC-MUT-01` s.d. `TC-MUT-07` |
| **`FR-07` (`NFR-03`, `NFR-07`)** | Pengelolaan regu/shift petugas & konfigurasi sistem (`R-02`) | `/petugas`, `/pengaturan`, `operations.routes.ts`, `ThemeProvider.tsx` | DFD Proc 6.0, `officers` & `app_settings` | `TC-OPS-01` s.d. `TC-OPS-08` |
| **`NFR-06`** | Keamanan komunikasi HTTP & integritas API (`R-02`, `R-05`) | `apps/api/src/main.ts` | Arsitektur Client–Server | `TC-SEC-01` s.d. `TC-SEC-03` |
