# Draf Tahap 1 — Bagian Awal, Bab I, dan Bab II

> **Catatan Format `.docx` Akhir:** Dokumen ini disiapkan sebagai naskah akademis Tahap 1 yang nantinya akan dirakit ke dalam file `.docx` berstandar karya ilmiah (Kertas A4, Margin standar Kiri 4 cm / Atas 3 cm / Kanan 3 cm / Bawah 3 cm, Font *Times New Roman*, Ukuran Judul 14 pt, Ukuran Isi 12 pt, Spasi 1,5). Bagian bertanda `[...]` dapat disesuaikan jika ada detail tambahan dari kampus atau tim.

---

## BAGIAN AWAL (FRONT MATTER)

### Halaman Sampul (Cover)

**RANCANG BANGUN SISTEM INFORMASI KEAMANAN KAMPUS DAN LAYANAN TERPADU POS SATPAM "SENTINEL" DI UIN PROF. K.H. SAIFUDDIN ZUHRI PURWOKERTO**

**LAPORAN PROYEK MATA KULIAH PENGEMBANGAN PERANGKAT LUNAK**

LOGO UIN SAIZU

Disusun untuk Memenuhi Persyaratan Tugas Mata Kuliah Pengembangan Perangkat Lunak

**Dosen Pengampu:**
Iif Alfiatul Mukaromah, S.Pd., M.Kom.

**Disusun Oleh:**
1. Alif 'Abdulqohhar (244110601005)
2. Cahyo Aji Saputra (244110601014)
3. Fauzan Burhan Panuntun (244110601021)
4. M. Syahrul Ramadan (244110601029)
5. Setia Sirajan Munawar (244110601047)

**PROGRAM STUDI INFORMATIKA**
**[NAMA FAKULTAS — SESUAIKAN]**
**UNIVERSITAS ISLAM NEGERI PROF. K.H. SAIFUDDIN ZUHRI PURWOKERTO**
**2026**

---

### Kata Pengantar

Puji syukur ke hadirat Allah SWT atas limpahan rahmat, taufik, dan hidayah-Nya sehingga penulis dapat menyelesaikan penyusunan Laporan Proyek Mata Kuliah Pengembangan Perangkat Lunak dengan judul *"Rancang Bangun Sistem Informasi Keamanan Kampus dan Layanan Terpadu Pos Satpam 'SENTINEL' di UIN Prof. K.H. Saifuddin Zuhri Purwokerto"* tepat pada waktunya.

Laporan ini disusun untuk mendokumentasikan seluruh tahapan rekayasa perangkat lunak—mulai dari analisis studi kasus, manajemen proyek menggunakan pendekatan *Agile*, penyusunan Spesifikasi Kebutuhan Perangkat Lunak (SRS), pemodelan sistem (DFD, UML, CDM/PDM, *Wireframe*, dan *Mockup*), implementasi aplikasi, hingga penyusunan dokumen *test case* dan pengujian sistem secara menyeluruh.

Penulis menyampaikan ucapan terima kasih kepada:
1. Ibu **Iif Alfiatul Mukaromah, S.Pd., M.Kom.**, selaku Dosen Pengampu mata kuliah Pengembangan Perangkat Lunak atas bimbingan, arahan, dan masukan selama proses pembelajaran dan pengembangan proyek.
2. Sivitas akademika Program Studi Informatika UIN Prof. K.H. Saifuddin Zuhri Purwokerto serta pihak satuan pengamanan kampus yang menjadi inspirasi studi kasus sistem ini.
3. Seluruh rekan anggota tim yang telah bekerja sama secara solid dalam merancang, mengembangkan, menguji, dan mendokumentasikan sistem **SENTINEL**.

Penulis menyadari bahwa laporan ini masih memiliki keterbatasan. Oleh karena itu, kritik dan saran yang membangun sangat diharapkan demi penyempurnaan di masa mendatang. Semoga laporan ini dapat memberikan manfaat bagi pembaca dan pengembangan sistem informasi di lingkungan kampus.

Purwokerto, Desember 2026

Tim Penyusun

---

### Abstrak

Operasional satuan pengamanan (satpam) di lingkungan perguruan tinggi seperti Universitas Islam Negeri Prof. K.H. Saifuddin Zuhri (UIN SAIZU) Purwokerto mencakup layanan harian yang krusial, antara lain penitipan barang mahasiswa dan tamu, penanganan laporan barang hilang dan temuan, pencatatan buku mutasi antar-shift jaga, serta pemantauan inventaris perlengkapan pos. Pengelolaan secara konvensional menggunakan buku log fisik berisiko menimbulkan ketidaksinkronan data antar-shift, lambatnya penelusuran barang hilang/temuan, kurangnya bukti serah terima yang terverifikasi, serta terbatasnya akses informasi bagi mahasiswa. Penelitian dan pengembangan ini menghasilkan **SENTINEL**, sebuah aplikasi web *full-stack* berbasis arsitektur *monorepo* menggunakan Next.js 15 dan React 19 pada sisi *frontend*, Express dan TypeScript pada sisi *backend*, serta basis data MySQL dengan Prisma ORM. Pengembangan sistem menerapkan model *Agile* yang bersifat iteratif dan adaptif terhadap perubahan kebutuhan selama proses pembangunan. Sistem menyediakan portal layanan publik untuk mahasiswa, *dashboard* operasional petugas dengan kontrol akses berbasis peran (`KOMANDAN` dan `SATPAM`), tiket QR Code serta tanda tangan digital untuk verifikasi pengambilan barang titipan dan Berita Acara Serah Terima (BAST), fitur *Auto-Match* berbasis kemiripan kata kunci untuk mencocokkan laporan hilang dan temuan, serta pencatatan log mutasi dan inventaris pos. Pengujian fungsional dan verifikasi statis menunjukkan seluruh modul berjalan sesuai spesifikasi kebutuhan yang telah dirancang.

**Kata Kunci:** *Sistem Keamanan Kampus, SENTINEL, Agile, Penitipan Barang, Lost and Found, Auto-Match, Berita Acara Serah Terima.*

---

## BAB I — PENDAHULUAN

### A. Latar Belakang dan Studi Kasus

Universitas Islam Negeri Prof. K.H. Saifuddin Zuhri (UIN SAIZU) Purwokerto memiliki mobilitas sivitas akademika dan tamu kampus yang tinggi setiap harinya. Di balik kelancaran aktivitas akademik tersebut, satuan pengamanan (satpam) kampus memegang peranan penting dalam menjaga ketertiban sekaligus memberikan layanan operasional langsung kepada mahasiswa, dosen, dan pengunjung di beberapa titik pos jaga, seperti Pos Gerbang Utama, Pos Barat, dan Pos Rektorat, yang beroperasi selama 24 jam dalam tiga pembagian waktu (*Shift Pagi 07:00–15:00*, *Shift Siang 15:00–23:00*, dan *Shift Malam 23:00–07:00*).

Berdasarkan observasi studi kasus terhadap alur kerja layanan pos keamanan kampus (*as-is*), terdapat sejumlah permasalahan utama dalam pengelolaan data secara konvensional:
1. **Pencatatan Penitipan Barang Masih Manual:** Data pemilik, nomor identitas (KTM/KTP), kondisi barang, dan lokasi penyimpanan masih dicatat secara tertulis sehingga rawan tercecer, sulit dicari saat pengambilan lintas shift, dan tidak memiliki bukti verifikasi pengambilan yang kuat.
2. **Penanganan Laporan Barang Hilang dan Temuan (*Lost and Found*) Kurang Terintegrasi:** Informasi barang temuan tidak tersampaikan secara terbuka kepada mahasiswa, sementara pencocokan antara laporan barang hilang dan laporan temuan harus diperiksa manual satu per satu sehingga memperlambat proses pengembalian.
3. **Pencatatan Buku Mutasi dan Inventaris Pos Rentan Terputus Antar-Shift:** Serah terima tugas jaga dan kondisi perlengkapan pos (seperti HT, senter taktis, monitor CCTV/NVR, dan kunci gerbang) pada buku fisik menyulitkan Komandan dan petugas shift berikutnya untuk melakukan audit historis secara cepat.
4. **Tidak Adanya Portal Mandiri bagi Mahasiswa:** Mahasiswa harus datang langsung ke pos jaga hanya untuk menanyakan apakah barangnya ditemukan atau untuk melaporkan kehilangan barang.

Untuk menjawab permasalahan tersebut, dirancang dan dibangun **SENTINEL** (*Sistem Keamanan & Layanan Satpam UIN SAIZU Purwokerto*) sebagai platform web terpadu (*to-be*). Melalui SENTINEL, mahasiswa dapat melacak status barang temuan dan mengirimkan laporan hilang secara mandiri melalui portal publik, sementara petugas pos (`SATPAM` dan `KOMANDAN`) dapat mengelola penitipan barang dengan kode tiket dan *QR Code*, melakukan pencocokan otomatis (*Auto-Match*) pada laporan hilang/temuan, mengesahkan pengambilan maupun Berita Acara Serah Terima (BAST) dengan tanda tangan digital, serta mencatat log mutasi dan inventaris pos secara terpusat.

### B. Rumusan Masalah

Berdasarkan latar belakang dan studi kasus di atas, rumusan masalah dalam proyek pengembangan perangkat lunak ini adalah sebagai berikut:
1. Bagaimana merancang dan membangun sistem informasi layanan keamanan kampus yang mampu mengintegrasikan layanan penitipan barang, pelaporan barang hilang/temuan, log mutasi shift, inventaris pos, dan portal informasi mahasiswa dalam satu platform terpadu?
2. Bagaimana menerapkan mekanisme keamanan akses berbasis peran (*Role-Based Access Control*), validasi serah terima menggunakan *QR Code* dan tanda tangan digital, serta pencocokan otomatis (*Auto-Match*) antara laporan barang hilang dan barang temuan?
3. Bagaimana mengelola proses pengembangan perangkat lunak secara adaptif menggunakan model *Agile* serta memverifikasi kualitas sistem melalui dokumen rancangan dan *test case* yang terstruktur?

### C. Tujuan Proyek

Tujuan dari pengembangan perangkat lunak **SENTINEL** adalah:
1. Menghasilkan aplikasi web *full-stack* untuk mendigitalisasi layanan operasional Pos Satpam UIN SAIZU Purwokerto secara terstruktur dan *real-time*.
2. Menyediakan fitur portal publik dan mahasiswa (`/portal-mahasiswa`) untuk pelacakan status barang serta pengajuan laporan kehilangan secara mandiri.
3. Menyediakan mekanisme validasi transaksi yang akuntabel berupa tiket *QR Code*, tanda tangan digital untuk pengambilan barang titipan dan pengesahan BAST, serta penguncian isi laporan yang telah tercatat.
4. Mengimplementasikan kontrol akses berbasis peran (`KOMANDAN` dan `SATPAM`), autentikasi JWT, dan proteksi percobaan login (*rate limiting*).
5. Menyusun dokumentasi rekayasa perangkat lunak secara lengkap meliputi perencanaan proyek, SRS, pemodelan (DFD, UML, CDM/PDM, *Wireframe/Mockup*), implementasi, hingga dokumen *test case* menyeluruh.

### D. Manfaat Proyek

1. **Bagi Sivitas Akademika (Mahasiswa, Dosen, dan Tamu):** Memperoleh kemudahan akses informasi status barang temuan, pelaporan kehilangan secara daring, serta jaminan keamanan penitipan barang dengan bukti tiket digital.
2. **Bagi Petugas Satpam dan Komandan Pos:** Mempercepat proses pencatatan, pencarian, pencocokan barang hilang/temuan, serah terima antar-shift, serta pengawasan kondisi perlengkapan pos secara terpusat.
3. **Bagi Pengembang dan Akademisi:** Menjadi penerapan nyata siklus rekayasa perangkat lunak modern (*Agile*, arsitektur *monorepo*, pemodelan sistem, dan penjaminan mutu berbasis *test case*) dalam pemenuhan mata kuliah Pengembangan Perangkat Lunak.

### E. Batasan Sistem

Agar pengembangan sistem tetap terfokus dan terukur, ruang lingkup sistem **SENTINEL** dibatasi pada hal-hal berikut:
1. Sistem dikembangkan berbasis web responsif dengan arsitektur *client-server* (*monorepo* Next.js 15 pada *frontend*, Express TypeScript pada *backend*, dan MySQL + Prisma ORM sebagai basis data).
2. Hak akses pengguna dibagi menjadi tiga kelompok utama: **Publik/Mahasiswa** (akses portal tanpa login), **Petugas (`SATPAM`)**, dan **Komandan (`KOMANDAN`)**.
3. Fitur utama mencakup: Portal Publik & Mahasiswa, Dashboard Operasional, Penitipan Barang (tiket `T-XXX`, QR Code, tanda tangan digital), Laporan Hilang & Temuan (kode `LAP-XXX`, *Auto-Match*, penguncian detail laporan, BAST), Log Mutasi Shift & Inventaris Pos, serta Manajemen Petugas dan Pengaturan Aplikasi (termasuk mode terang/gelap).
4. Penyimpanan unggahan foto barang menggunakan penyimpanan berkas lokal server (`apps/api/uploads`) dengan batas ukuran maksimal 5 MB dan format JPG, PNG, atau WEBP.
5. Proses *Auto-Match* menggunakan pencocokan kemiripan kata kunci berbasis tokenisasi teks pada nama barang, kategori, lokasi, dan deskripsi, tanpa menggunakan pemrosesan citra/AI komputer visi.

---

## BAB II — MANAJEMEN PROYEK DAN MODEL PENGEMBANGAN PERANGKAT LUNAK

### A. Model Pengembangan Perangkat Lunak yang Digunakan

Pengembangan sistem **SENTINEL** menerapkan **Model Pengembangan Perangkat Lunak *Agile*** (*Agile Software Development*) dengan pendekatan iteratif-inkremental. Pemilihan model *Agile* didasarkan pada karakteristik proyek yang membutuhkan fleksibilitas tinggi terhadap perubahan kebutuhan dan penyempurnaan fitur di tengah proses pembangunan—misalnya penyesuaian alur penguncian detail laporan agar tidak dapat dimanipulasi setelah tercatat, penambahan fitur *Auto-Match* beserta skor kecocokan, penambahan *QR Code* dan kanvas tanda tangan digital, serta penambahan manajemen inventaris pos secara dinamis.

Dalam penerapannya, siklus *Agile* pada proyek SENTINEL dijalankan melalui beberapa fase berulang (*sprint*) dengan tahapan inti pada setiap iterasi sebagai berikut:

1. ***Requirements Gathering & Backlog Refinement*:** Mengidentifikasi kebutuhan operasional pos keamanan dari studi kasus, menyusun *Product Backlog*, dan memprioritaskan fitur yang paling krusial untuk dikerjakan pada setiap *sprint*.
2. ***Sprint Planning & Design*:** Memecah *backlog* menjadi tugas teknis pada sisi basis data, API *backend*, dan antarmuka *frontend*, termasuk penyesuaian DFD, skema Prisma (CDM/PDM), serta *wireframe* halaman terkait.
3. ***Iterative Development (Implementation)*:** Membangun modul secara inkremental per fitur (dimulai dari fondasi basis data & autentikasi, dilanjutkan portal publik & penitipan, laporan & *Auto-Match*, hingga mutasi, inventaris, dan penyempurnaan UI/keamanan).
4. ***Testing & Verification*:** Melakukan pengecekan tipe statis (`tsc --noEmit`), *build verification*, pengujian endpoint API, serta evaluasi skenario fungsional (*black-box testing*) di akhir setiap iterasi.
5. ***Review & Retrospective*:** Mengevaluasi hasil iterasi bersama seluruh anggota tim; apabila ditemukan perubahan kebutuhan atau celah logika bisnis (seperti proteksi *brute-force login*, validasi status `SELESAI`/`SUDAH_DIAMBIL`, atau dukungan tema terang/gelap), perubahan tersebut langsung dimasukkan ke *backlog* iterasi berikutnya.

### B. Manajemen Proyek Perangkat Lunak

Agar pengembangan sistem berjalan terstruktur dan selesai tepat waktu, tim menerapkan manajemen perangkat lunak yang meliputi pengorganisasian tim, perencanaan kerja (*Work Breakdown Structure* & jadwal *sprint*), manajemen konfigurasi kode, serta manajemen risiko.

#### 1. Struktur Tim dan Pembagian Peran
Proyek dikerjakan oleh tim yang terdiri dari 5 mahasiswa Program Studi Informatika dengan pembagian tanggung jawab kolaboratif *(dapat disesuaikan kembali oleh tim sesuai kontribusi aktual)*:

**Tabel 2.1** Struktur Tim dan Pembagian Peran Proyek SENTINEL

| No | Nama Anggota | NIM | Peran Utama (Role) | Tanggung Jawab Utama |
| :-: | :--- | :---: | :--- | :--- |
| 1 | Alif 'Abdulqohhar | 244110601005 | *Project Manager & System Analyst* | Koordinasi *sprint*, analisis studi kasus, penyusunan SRS, RTM, serta sinkronisasi DFD/UML. |
| 2 | Cahyo Aji Saputra | 244110601014 | *Frontend & UI/UX Developer* | Perancangan *wireframe/mockup*, implementasi Next.js App Router, Tailwind CSS, `SignaturePad`, dan QR Code. |
| 3 | Fauzan Burhan Panuntun | 244110601021 | *Database & DevOps Engineer* | Perancangan ERD (CDM/PDM), skema Prisma & `seed.ts`, manajemen MySQL, serta konfigurasi Docker. |
| 4 | M. Syahrul Ramadan | 244110601029 | *Quality Assurance & Technical Writer* | Penyusunan dokumen *test case*, eksekusi pengujian fungsional/API, serta kompilasi laporan proyek. |
| 5 | Setia Sirajan Munawar | 244110601047 | *Backend & Security Developer* | Perancangan REST API Express, autentikasi JWT, RBAC, *rate limiter*, *Auto-Match*, dan validasi BAST. |

#### 2. Work Breakdown Structure (WBS) dan Jadwal Iterasi (*Sprint*)
Pekerjaan proyek dipecah ke dalam 4 *sprint* utama berikut *(estimasi durasi dapat disesuaikan dengan jadwal perkuliahan)*:

**Tabel 2.2** *Work Breakdown Structure* (WBS) dan Jadwal Iterasi (*Sprint*)

| Iterasi | Fokus & Paket Kerja (WBS) | Luaran Utama (*Deliverables*) |
| :--- | :--- | :--- |
| **Sprint 1** | Inisiasi, Analisis Studi Kasus, Desain Basis Data & Fondasi Proyek | Dokumen analisis kebutuhan awal, setup *monorepo* (`package.json`), skema MySQL/Prisma (`schema.prisma`), data awal (`seed.ts`), dan modul autentikasi JWT (`/api/auth`). |
| **Sprint 2** | Layanan Inti Publik, Dashboard & Penitipan Barang | Landing page (`/`), Portal Mahasiswa (`/portal-mahasiswa`), Dashboard (`/dashboard`), modul Penitipan Barang (`/penitipan`) lengkap dengan upload foto, tiket `T-XXX`, *QR Code*, dan verifikasi tanda tangan digital. |
| **Sprint 3** | Layanan Pelaporan, *Auto-Match*, BAST & Operasional Pos | Modul Laporan Hilang/Temuan (`/laporan`), algoritma *Auto-Match*, fitur penguncian isi laporan, pengesahan BAST, serta modul Buku Mutasi & Inventaris Pos (`/mutasi`). |
| **Sprint 4** | Manajemen Petugas, Pengaturan, Hardening Keamanan, Pengujian & Dokumentasi | Modul Petugas (`/petugas`) & Pengaturan (`/pengaturan`), Dark/Light Mode, *brute-force lockout* & *token revocation*, konfigurasi Docker (`docker-compose.prod.yml`), pengujian menyeluruh, dan finalisasi laporan. |

#### 3. Manajemen Konfigurasi dan Kontrol Versi
Sistem dikelola menggunakan struktur *monorepo* berbasis **NPM Workspaces** pada repositori terpusat agar ketergantungan antar-paket tetap konsisten:
- `apps/web`: Aplikasi *frontend* Next.js 15.
- `apps/api`: Layanan REST API Express TypeScript.
- `packages/database`: Paket bersama `@sentinel/database` berisi definisi skema Prisma, SQL, dan skrip *seeding*.
- Kontrol versi menggunakan Git dengan pemisahan konfigurasi lingkungan melalui berkas `.env.example` dan `.env` agar kredensial sensitif (seperti `DATABASE_URL` dan `JWT_SECRET`) tidak terekspos ke repositori.

#### 4. Manajemen Risiko dan Strategi Mitigasi

**Tabel 2.3** Manajemen Risiko dan Strategi Mitigasi

| Kode | Risiko yang Diidentifikasi | Dampak | Probabilitas | Strategi Mitigasi |
| :---: | :--- | :---: | :---: | :--- |
| **R-01** | Perubahan kebutuhan fitur di tengah pengembangan (*scope creep*) | Sedang | Tinggi | Menerapkan siklus *Agile sprint* pendek, mengevaluasi perubahan pada *sprint review*, dan memprioritaskan *backlog*. |
| **R-02** | Akses tidak sah ke fungsi administratif (hapus laporan / kelola petugas) | Tinggi | Sedang | Menerapkan middleware `requireAuth` (JWT) dan `requireRole('KOMANDAN')` pada endpoint sensitif serta proteksi UI. |
| **R-03** | Percobaan tebak kata sandi (*brute-force*) pada halaman login petugas | Tinggi | Sedang | Mengimplementasikan pembatasan percobaan gagal per akun (5x) dan per IP (20x) dengan *lockout* 5 menit serta perbandingan *hash* konstan. |
| **R-04** | Manipulasi isi laporan atau penghapusan arsip yang sudah selesai | Tinggi | Rendah | Mengunci perubahan field detail pada `PATCH /api/laporan/:id` dan menolak modifikasi/penghapusan status `SELESAI` atau `SUDAH_DIAMBIL` (`409 Conflict`). |
| **R-05** | Kegagalan integrasi tipe data antara *backend* dan *frontend* | Sedang | Sedang | Menggunakan TypeScript pada seluruh *workspace* dan menjalankan `npm run typecheck` sebelum *build*. |

### C. Keterkaitan Studi Kasus dan Manajemen Proyek dengan Spesifikasi Kebutuhan Perangkat Lunak (SRS)

Keberhasilan rekayasa perangkat lunak bergantung pada ketertelusuran (*traceability*) antara masalah nyata di lapangan, cara tim mengelolanya, dan spesifikasi kebutuhan yang dibangun. Keterkaitan antara **Studi Kasus**, **Manajemen Proyek (*Agile*)**, dan **Spesifikasi Kebutuhan Perangkat Lunak (SRS)** pada sistem SENTINEL dijabarkan sebagai berikut:

1. **Dari Masalah Studi Kasus Menuju Kebutuhan Fungsional (FR):**
   Setiap kendala operasional di Pos Satpam UIN SAIZU Purwokerto diterjemahkan langsung menjadi kelompok kebutuhan fungsional dalam SRS:
   - Masalah pencatatan penitipan manual dan risiko tertukar → melahirkan kebutuhan **Manajemen Penitipan Barang (`FR-04`)** dengan kode tiket otomatis, foto barang, *QR Code*, dan tanda tangan digital saat pengambilan.
   - Masalah lambatnya pencocokan barang hilang dan temuan serta kurangnya keterbukaan informasi → melahirkan **Portal Publik & Mahasiswa (`FR-02`)** serta modul **Laporan Hilang/Temuan, *Auto-Match*, dan BAST (`FR-05`)**.
   - Masalah terputusnya catatan antar-shift dan inventaris pos → melahirkan modul **Log Mutasi & Inventaris Pos (`FR-06`)** dan **Dashboard Ringkasan (`FR-03`)**.
   - Masalah pengawasan personel pos dan pembagian wewenang Komandan vs Satpam → melahirkan kebutuhan **Autentikasi (`FR-01`)** dan **Manajemen Petugas & Pengaturan (`FR-07`)**.
2. **Dari Manajemen Proyek (*Agile*) Menuju Prioritas & Kontrol Kualitas SRS:**
   - Pembagian 4 *sprint* pada manajemen proyek menentukan urutan realisasi kebutuhan SRS berdasarkan dependensi teknis (kebutuhan autentikasi & skema data direalisasikan pada *Sprint 1* sebelum fitur layanan operasional pada *Sprint 2–3*).
   - Identifikasi risiko keamanan dan integritas data pada tabel manajemen risiko (`R-02` hingga `R-05`) secara langsung menghasilkan **Kebutuhan Non-Fungsional (`NFR`)** pada SRS, seperti kewajiban otorisasi peran, pembatasan login, validasi format foto, dan penguncian arsip transaksi selesai.
3. **Jembatan Menuju Pengujian (*Test Case*):**
   Seluruh kebutuhan fungsional (`FR`) dan non-fungsional (`NFR`) pada Bab III akan dipetakan satu per satu ke dalam *Requirements Traceability Matrix* (RTM) sehingga setiap butir kebutuhan memiliki rancangan desain (Bab IV) dan skenario *test case* terverifikasi (Bab VI).
