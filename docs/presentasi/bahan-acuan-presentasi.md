# Bahan Acuan Presentasi Proyek SENTINEL

**Judul Proyek:** Rancang Bangun Sistem Informasi Keamanan Kampus dan Layanan Terpadu Pos Satpam **"SENTINEL"** di UIN Prof. K.H. Saifuddin Zuhri Purwokerto  
**Mata Kuliah:** Pengembangan Perangkat Lunak (PPL)  
**Dosen Pengampu:** Iif Alfiatul Mukaromah, S.Pd., M.Kom.  
**Tim Pengembang (Kelompok):**
1. Alif 'Abdulqohhar (`244110601005`) — *Project Manager & System Analyst*
2. Cahyo Aji Saputra (`244110601014`) — *Frontend & UI/UX Developer*
3. Fauzan Burhan Panuntun (`244110601021`) — *Database Engineer*
4. Hilmy Atila Rafif (`244110601025`) — *DevOps & Maintenance Engineer*
5. M. Syahrul Ramadan (`244110601029`) — *Quality Assurance & Technical Writer*
6. Setia Sirajan Munawar (`244110601047`) — *Backend & Security Developer*

> **Tujuan Dokumen Ini:** Menjadi panduan belajar, naskah alur bicara (*talking points*), panduan *live demo*, skenario *live testing*, serta bahan antisipasi tanya-jawab (*Q&A*) yang selaras 100% dengan **5 Indikator Penilaian Presentasi**.

---

## Ringkasan Cepat Peta Indikator Penilaian

| No | Indikator Penilaian | Inti yang Harus Dikuasai Saat Presentasi | Estimasi Waktu (jika 15–20 menit) |
| :-: | :--- | :--- | :---: |
| **1** | **Analisis Kebutuhan** | Alasan proyek dibuat (*as-is* vs *to-be*), kebutuhan 3 kelompok klien, serta daftar fitur (`FR-01`–`FR-07` & `NFR-01`–`NFR-07`). | 3 menit |
| **2** | **Desain** | Hubungan *Wireframe* → *Mockup* Figma & diagram sistem (DFD/ERD/UML), serta **alasan rasional** di balik setiap keputusan desain UI/UX dan arsitektur. | 3 menit |
| **3** | **Implementasi (Demo Sistem)** | Menunjukkan aplikasi nyata berjalan (`Next.js` + `Express` + `MySQL`) dari portal publik hingga seluruh modul dashboard petugas. | 5 menit |
| **4** | **Pengujian Secara Langsung** | Menjalankan uji fungsional & keamanan (*positive* dan *negative case*) secara *live* di hadapan penguji sesuai dokumen 54 *Test Case*. | 4 menit |
| **5** | **Pemeliharaan (*Maintenance*)** | Menjelaskan keterbatasan teknis saat ini secara objektif dan rencana perbaikan/pengembangan lanjutan (*roadmap*). | 2 menit |

---

## 1. Analisis Kebutuhan

### 1.1 Kenapa Proyek SENTINEL Dibuat? (Latar Belakang Masalah)
Pos keamanan kampus (Pos Gerbang Utama, Pos Barat, dan Pos Rektorat) di UIN SAIZU Purwokerto beroperasi **24 jam dalam 3 shift** (*Shift Pagi 07:00–15:00*, *Shift Siang 15:00–23:00*, dan *Shift Malam 23:00–07:00*). Sebelum adanya sistem, seluruh operasional masih dilakukan secara konvensional menggunakan buku log fisik (*as-is*), yang menimbulkan **4 masalah utama**:

1. **Pencatatan Penitipan Barang Masih Manual:** Data pemilik, nomor identitas (KTM/KTP), kondisi barang, dan rak penyimpanan dicatat di kertas/buku sehingga rawan tercecer, sulit dicari saat pengambilan lintas shift, dan tidak memiliki bukti serah terima yang kuat.
2. **Penanganan Barang Hilang & Temuan (*Lost and Found*) Lambat dan Tidak Terbuka:** Informasi barang temuan hanya tersimpan di pos jaga tanpa media publikasi untuk mahasiswa; pencocokan antara laporan kehilangan dan barang temuan harus diperiksa manual satu per satu.
3. **Buku Mutasi Jaga & Inventaris Pos Rentan Terputus Antar-Shift:** Serah terima tugas jaga serta pengecekan perlengkapan pos (HT, senter taktis, kunci gerbang, dan perlengkapan jaga lainnya) pada buku fisik menyulitkan Komandan maupun petugas shift berikutnya melakukan audit riwayat dengan cepat.
4. **Tidak Ada Portal Layanan Mandiri Mahasiswa:** Mahasiswa harus datang langsung ke pos satpam hanya untuk menanyakan apakah barangnya ditemukan atau untuk melapor kehilangan.

**Solusi (*To-Be*):** Membangun **SENTINEL**, aplikasi web terpadu yang menghubungkan layanan publik mahasiswa dengan operasional harian satpam dan pengawasan komandan pos.

---

### 1.2 Kebutuhan Klien (*Client / Stakeholder Needs*)
Pengguna sistem SENTINEL terbagi menjadi **3 kelompok utama** dengan kebutuhan yang berbeda:

| Aktor / Klien | Cara Akses | Kebutuhan Utama Klien |
| :--- | :---: | :--- |
| **1. Mahasiswa / Civitas / Tamu (Publik)** | Tanpa Login | • Melihat etalase barang temuan terbaru di kampus.<br>• Melacak status barang titipan atau laporan hilang/temuan menggunakan kode tiket, nama barang, atau lokasi.<br>• Mengajukan laporan barang hilang secara daring beserta unggahan foto tanpa harus langsung ke pos.<br>• Mendapatkan bukti tiket penitipan yang jelas dan aman. |
| **2. Petugas Jaga (`SATPAM`)** | Login Petugas (Email / NRP) | • Melihat ringkasan operasional pos secara langsung saat mulai shift.<br>• Mencatat penitipan barang dengan cepat, menerbitkan tiket & QR Code, serta memverifikasi pengambilan dengan tanda tangan digital.<br>• Mencatat laporan hilang/temuan, mencari kecocokan otomatis (*Auto-Match*), dan mengesahkan Berita Acara Serah Terima (BAST).<br>• Mencatat buku mutasi pergantian shift dan memantau kesiapan inventaris pos. |
| **3. Komandan Regu (`KOMANDAN`)** | Login Petugas + Hak Akses Penuh | • Memiliki seluruh kemampuan operasional `SATPAM`.<br>• Mengelola data personel satpam, penugasan pos, regu shift, dan status keaktifan (`AKTIF` / `CUTI`).<br>• Mengubah konfigurasi sistem dan aturan operasional pos.<br>• Memiliki wewenang khusus menghapus laporan aktif yang keliru/tidak valid (tetapi tetap tidak bisa menghapus arsip yang sudah `SELESAI`). |

---

### 1.3 Fitur yang Dibutuhkan (Pemetaan Masalah → Kebutuhan → Fitur)

Sistem menerapkan **7 kelompok Fitur Utama (`FR-01` s.d. `FR-07`)** dan **7 Aturan Kualitas & Keamanan (`NFR-01` s.d. `NFR-07`)**. Pada bagian ini, penting untuk membedakan mana **kebutuhan inti dari SKPL awal** dan mana **fitur nilai tambah (inovasi pengembangan)** di luar SKPL awal:

**A. Fitur Inti Sesuai Kebutuhan SKPL Awal (`FR-01` s.d. `FR-05`):**

1. **`FR-01` Autentikasi & Manajemen Sesi (`/login`)**:
   - Petugas bisa masuk menggunakan Email atau nomor NRP.
   - Akun petugas yang sedang berstatus `CUTI` otomatis ditolak masuk demi keamanan pos.
   - Sesi login dicek secara otomatis dan langsung dimatikan saat petugas menekan tombol Keluar (*Logout*).
2. **`FR-02` Portal Publik & Layanan Mahasiswa (`/`, `/portal-mahasiswa`)**:
   - Halaman beranda berisi informasi layanan keamanan dan alur pelayanan pos utama.
   - Etalase maksimal 6 barang temuan terbaru (`DITEMUKAN` / `DIPROSES`).
   - Fitur lacak status barang berdasarkan kode tiket (`T-XXX`), kode laporan (`LAP-XXX`), nama barang, pemilik, atau lokasi.
   - Formulir laporan kehilangan mandiri + unggah foto opsional (otomatis mendapat kode laporan `LAP-XXX` dengan status awal `MENUNGGU`).
3. **`FR-03` Dashboard Operasional Petugas (`/dashboard`)**:
   - Ringkasan angka operasional saat itu juga: jumlah petugas aktif, total layanan, penitipan aktif & siap diambil, serta laporan terbuka & diproses.
   - Daftar aktivitas terbaru dan jendela detail transaksi + tombol cepat untuk mencatat penitipan, laporan, atau mutasi.
4. **`FR-04` Manajemen Penitipan Barang (`/penitipan`)**:
   - Pencatatan barang titipan baru dengan kode tiket otomatis `T-XXX` dan unggahan foto.
   - Pembuatan **QR Code tiket** otomatis untuk mempermudah pengecekan saat pengambilan.
   - Verifikasi pengambilan dengan **tanda tangan digital di layar** → status otomatis menjadi `SUDAH_DIAMBIL`, waktu pengambilan tercatat, dan data terkunci agar tidak bisa diubah atau dihapus.
5. **`FR-05` Laporan Hilang & Temuan, *Auto-Match*, dan BAST (`/laporan`)**:
   - Pencatatan laporan `HILANG` (status awal `MENUNGGU`) dan `TEMUAN` (status awal `DITEMUKAN`).
   - **Penguncian detail isi laporan:** Setelah tercatat, hanya `status` perkembangan yang boleh diperbarui; isi laporan tidak bisa diubah.
   - ***Auto-Match*:** Mencocokkan laporan secara otomatis dengan lawan jenisnya (`HILANG` ↔ `TEMUAN`) yang belum `SELESAI`, lalu menampilkan maksimal 4 kandidat teratas beserta skor kecocokan (**45%–98%**) dan alasannya.
   - **Pengesahan BAST:** Pengisian identitas penerima dan tanda tangan digital → menghasilkan nomor resmi `BAST-LAP-XXX`, status menjadi `SELESAI`, dan arsip terkunci.

**B. Fitur Nilai Tambah / Inovasi Pengembangan di Luar SKPL Awal (`FR-06` & `FR-07`):**

> **Cara Menjelaskan Saat Presentasi:** Dalam rekayasa perangkat lunak, `FR-06` dan `FR-07` disebut sebagai **Fitur Nilai Tambah (*Value-Added Features*)** atau **Inovasi Pengembangan (*Scope Enhancement*)** yang lahir dari proses *Agile*. Fitur ini melampaui permintaan SKPL awal agar sistem tidak hanya mengurus barang titipan dan hilang-temu, tetapi benar-benar mendukung operasional harian pos satpam secara menyeluruh.

6. **`FR-06` Buku Mutasi Shift & Inventaris Pos (`/mutasi`) — *Inovasi Operasional Pos*:**
   - Pencatatan jurnal serah terima shift yang otomatis mencantumkan nama petugas yang sedang login.
   - Pengelolaan daftar perlengkapan pos (HT, senter, kunci gerbang, dll.) lengkap dengan validasi jumlah alat yang siap pakai tidak boleh melebihi total unitnya.
7. **`FR-07` Manajemen Petugas & Pengaturan Sistem (`/petugas`, `/pengaturan`) — *Inovasi Tata Kelola & Kenyamanan*:**
   - Daftar seluruh personel pos beserta jadwal shift mingguan.
   - Tambah/edit/hapus petugas (khusus `KOMANDAN`), pengaturan aturan pos, dan tombol ganti tema *Dark/Light Mode*.

**Ringkasan Aturan Kualitas & Keamanan (`NFR`) yang Menjaga Sistem:**
- **`NFR-01` Keamanan Akun & Sesi:** Kata sandi petugas dienkripsi (tidak disimpan dalam bentuk teks asli), sesi login berlaku 8 jam, dan akses langsung mati begitu petugas melakukan *Logout*.
- **`NFR-02` Perlindungan Salah Sandi Berulang (*Brute-Force*):** Jika gagal login 5 kali berturut-turut pada akun yang sama (atau 20 kali dari perangkat yang sama), akses login dikunci sementara selama 5 menit.
- **`NFR-03` Pembagian Hak Akses (`SATPAM` vs `KOMANDAN`):** Satpam hanya mengakses operasional harian; hanya Komandan yang boleh mengelola data petugas, menyimpan pengaturan sistem, dan menghapus laporan aktif.
- **`NFR-04` Pemeriksaan Input & Berkas Foto:** Kolom wajib tidak boleh dikosongkan, dan unggahan foto hanya menerima file gambar (`JPG/PNG/WEBP`) maksimal `5 MB`.
- **`NFR-05` Penguncian Data & Arsip Selesai:** Isi laporan yang sudah tercatat tidak boleh dimanipulasi, dan data yang sudah tuntas (`SUDAH_DIAMBIL` atau `SELESAI`) dikunci agar tidak bisa diubah atau dihapus.
- **`NFR-06` Keamanan Komunikasi Server:** Server menyembunyikan identitas teknologi internalnya dan hanya mengizinkan akses dari alamat web aplikasi resmi.
- **`NFR-07` Kemudahan Penggunaan:** Tampilan rapi di layar komputer maupun HP, tersedia mode gelap & terang, ada pesan notifikasi setiap aksi berhasil/gagal, serta tanda tangan digital bisa digoreskan lewat *mouse* maupun layar sentuh.

---

## 2. Desain (Mockup, Arsitektur, & Alasan Desain)

Saat presentasi bagian Desain, jangan hanya menunjukkan gambar *Wireframe* dan *Mockup* Figma (`docs/desain/figma/`) serta diagram (`DFD`, `ERD`, `UML`), tetapi **jelaskan alasan di balik keputusan desainnya ("Kenapa dibuat seperti itu?")**.

### 2.1 Evolusi Desain: Dari *Wireframe* (Sketsa Kasar) ke *Mockup* (Tampilan Akhir)
- Tim merancang **11 *Wireframe*** terlebih dahulu (`docs/desain/figma/wireframe/`) untuk menyepakati tata letak menu, urutan informasi, dan alur kerja (halaman publik, login, dashboard petugas, hingga jendela pop-up aksi).
- Selanjutnya ditingkatkan menjadi **14 *Mockup High-Fidelity*** (`docs/desain/figma/mockup/`) dengan warna dan jenis huruf yang seragam (**Inter**), mendukung **Dark Mode & Light Mode**, serta 4 tampilan pop-up khusus (*Tiket QR*, *Verifikasi Pengambilan TTD*, *Auto-Match*, dan *BAST*).

### 2.2 Poin Kunci Menjawab Pertanyaan: *"Kenapa Desainnya Seperti Itu?"*

1. **Kenapa Halaman Publik Dipisah dari Dashboard Petugas?**
   - **Alasan:** Mahasiswa/tamu butuh akses cepat tanpa ribet login untuk mengecek barang temuan atau melapor kehilangan. Sebaliknya, data internal pos (identitas lengkap penitip, catatan mutasi, perlengkapan pos, dan data petugas) bersifat rahasia sehingga harus dilindungi halaman login petugas.

2. **Kenapa Tema Default-nya *Dark Mode* (Gelap) dengan Opsi *Light Mode* (Terang)?**
   - **Alasan:** Pos satpam beroperasi 24 jam, termasuk shift sore dan malam hari (15:00–07:00) di ruangan jaga yang lampunya sering redup. Mode gelap membuat layar tidak menyilaukan dan mata petugas tidak cepat lelah. Mode terang tetap disediakan agar nyaman dilihat pada siang hari atau saat presentasi di ruang terang, dan pilihan tema tersimpan otomatis di browser.

3. **Kenapa Menu Samping (*Sidebar*) Berwarna Biru Gelap Konsisten?**
   - **Alasan:** Warna biru gelap melambangkan ketertiban, keamanan, dan wibawa institusi. Dengan menjaga *sidebar* tetap biru gelap meskipun di mode terang, petugas langsung bisa membedakan mana menu navigasi (kiri) dan mana area isi data (kanan).

4. **Kenapa Status Barang Memakai Warna yang Berbeda-beda (*StatusBadge*)?**
   - **Alasan:** Petugas pos melayani antrean dengan cepat. Warna penanda membuat status barang langsung terbaca sekilas tanpa perlu membaca kalimat panjang:
     - **Kuning:** `DITITIPKAN` / `MENUNGGU` (butuh perhatian / masih proses awal).
     - **Biru:** `SIAP_DIAMBIL` / `DITEMUKAN` / `DIPROSES` (sedang ditindaklanjuti).
     - **Hijau:** `SUDAH_DIAMBIL` / `SELESAI` / `AKTIF` (sudah tuntas / petugas siap tugas).
     - **Abu-abu/Merah:** `CUTI` / peringatan gagal / kondisi rusak.

5. **Kenapa Halaman Penitipan & Laporan Punya Tampilan Kartu (*Card*) & Daftar (*List*) serta Pop-up (*Modal*)?**
   - **Alasan:** Tampilan **Kartu** memudahkan petugas mengenali barang secara visual lewat foto dan statusnya, sedangkan tampilan **Daftar** memudahkan melihat banyak baris data sekaligus. Proses penting seperti QR Code, tanda tangan digital, *Auto-Match*, dan BAST dibuat dalam bentuk **pop-up** agar petugas tidak perlu bolak-balik pindah halaman.

6. **Kenapa Ada Tanda Tangan Digital & *QR Code* Langsung di Web?**
   - **Alasan:** Kanvas tanda tangan di web bisa langsung dipakai dengan *mouse* komputer pos maupun layar sentuh HP/tablet, sehingga pos satpam tidak perlu membeli alat tanda tangan tambahan. *QR Code* juga memudahkan mahasiswa menunjukkan bukti tiket `T-XXX` saat mengambil barang.

7. **Kenapa Isi Laporan Dikunci Setelah Tercatat & Riwayat Petugas Tidak Ikut Terhapus?**
   - **Alasan:**
     - Detail laporan barang hilang/temuan dikunci setelah masuk agar tidak ada pihak yang mengubah-ubah isi laporan demi menjaga keaslian bukti.
     - Pada basis data, aturan relasinya dibuat agar apabila akun seorang satpam dihapus oleh Komandan (misal karena pensiun/pindah), **catatan penitipan dan log mutasi yang pernah dibuatnya tetap tersimpan utuh** sebagai arsip audit.

8. **Kenapa Aplikasi Dibagi Menjadi 3 Bagian Utama (Tampilan Web, Server API, dan Database) dalam Satu Proyek?**
   - **Alasan:** Pembagian ini membuat tanggung jawab tim jelas (tim *frontend* fokus tampilan, tim *backend* fokus logika & keamanan, tim *database* fokus penyimpanan data), mudah dijalankan bersamaan di satu laptop saat demo (`npm run dev`), dan rapi saat nanti dipasang ke server kampus.

---

## 3. Implementasi dengan Menunjukkan Sistem (*Live Demo*)

### 3.1 Persiapan Teknis Sebelum Tampil (Checklist H-15 Menit)

1. **Pastikan MySQL aktif** di port `3306` (misalnya lewat Laragon).
2. **Pastikan database sudah ter-seed ulang** jika sebelumnya dipakai uji coba kotor:
   ```powershell
   npm run db:push
   npm run db:seed
   ```
3. **Jalankan server aplikasi** dari root folder `Sentinel`:
   ```powershell
   npm run dev
   ```
   Tunggu hingga kedua proses aktif:
   - API (`@sentinel/api`): `http://localhost:4000`
   - Web (`@sentinel/web`): `http://localhost:3000`
4. **Siapkan Akun Demo (hasil `seed.ts`, password semua akun: `sentinel123`):**
   - **Komandan (`KOMANDAN`):** `petugas@uin-saizu.ac.id` atau `NRP 0108` (*Budi Santoso*, Pos Gerbang Utama)
   - **Satpam (`SATPAM`):** `agus.setiawan@uin-saizu.ac.id` atau `NRP 0114` (*Agus Setiawan*, Pos Barat)
   - **Akun Cuti (`CUTI` — untuk uji penolakan login):** `hendra.wijaya@uin-saizu.ac.id` atau `NRP 0219` (*Hendra Wijaya*)
5. **Siapkan 1 file gambar `.jpg`/`.png` kecil (< 1 MB)** dan **1 file bukan gambar (mis. `.pdf` atau `.txt`)** di folder mudah diakses untuk demo upload & uji validasi!

---

### 3.2 Skenario Alur *Live Demo* Sistem (Urutan Direkomendasikan)

Ikuti alur cerita nyata dari sudut pandang **Mahasiswa → Satpam → Komandan**:

1. **Landing Page (`http://localhost:3000/`)**
   - Tunjukkan halaman informasi layanan keamanan kampus, alur kerja layanan, dan panel informasi pos utama.
   - Klik tombol **Portal Mahasiswa**.

2. **Portal Layanan Mahasiswa (`http://localhost:3000/portal-mahasiswa`)**
   - Tunjukkan **etalase barang temuan** terbaru (misal `LAP-019` Kunci Motor Honda Vario 125, `LAP-018` Dompet Kulit Hitam Eiger).
   - Gunakan kotak **Pencarian / Lacak Status**: ketik `T-024` atau `Vario` → tunjukkan hasil pelacakan status secara *real-time*.
   - Buka modal **Lapor Kehilangan**, ajukan 1 laporan kehilangan baru (misal: *"Kunci Motor Vario Hitam"*, lokasi *"Gedung B / Parkiran"*, lampirkan foto `.jpg`), lalu tunjukkan kode laporan otomatis `LAP-XXX` yang muncul lewat *toast notification*.

3. **Login Petugas (`http://localhost:3000/login`)**
   - Login sebagai **Komandan** (`petugas@uin-saizu.ac.id` / `sentinel123`) untuk menampilkan seluruh fitur termasuk hak administratif.

4. **Dashboard Operasional (`http://localhost:3000/dashboard` — *"Ringkasan keamanan"*)**
   - Tunjukkan 4 kartu metrik *real-time*, daftar aktivitas penitipan & laporan terbaru, serta klik salah satu item untuk membuka modal detail.

5. **Modul Penitipan Barang (`http://localhost:3000/penitipan`)**
   - Tunjukkan tampilan *Card View* / *List View* dan filter status (`DITITIPKAN`, `SIAP_DIAMBIL`, `SUDAH_DIAMBIL`).
   - Klik **Catat Penitipan Baru** → isi data penitip & barang → tunjukkan tiket baru otomatis (`T-025` dst.).
   - Buka modal **Tiket Digital Penitipan Barang** → tunjukkan **QR Code** unik yang ter-generate otomatis.
   - Klik **Verifikasi Pengambilan Barang** pada salah satu tiket aktif (misal `T-023` atau tiket baru yang barusan dibuat) → goreskan tanda tangan di `SignaturePad` → simpan dan tunjukkan status berubah menjadi `SUDAH_DIAMBIL`.

6. **Modul Laporan Hilang & Temuan (`http://localhost:3000/laporan`)**
   - Tunjukkan laporan kehilangan mahasiswa yang tadi dikirim dari Portal Mahasiswa sudah langsung masuk di daftar petugas!
   - Klik tombol **Auto-Match** (*"Pencocokan Cerdas Barang Hilang & Temuan"*) pada laporan `HILANG` tersebut → tunjukkan sistem menampilkan kandidat barang `TEMUAN` beserta **skor persentase kecocokan (45%–98%)** dan alasan kecocokan (*Kategori*, *Lokasi*, kata kunci barang).
   - Lanjutkan klik **Buat BAST** (*"Berita Acara Serah Terima Barang (BAST)"*) → isi nama & nomor identitas penerima, goreskan tanda tangan digital → sahkan dan tunjukkan nomor `BAST-LAP-XXX` serta status berubah menjadi `SELESAI`.

7. **Modul Buku Mutasi & Inventaris Pos (`http://localhost:3000/mutasi`)**
   - Tunjukkan jurnal serah terima shift (*Buku mutasi jaga*) dan catat 1 log mutasi baru → tunjukkan nama petugas pencatat otomatis terisi sesuai akun yang sedang login.
   - Tunjukkan tabel **Perlengkapan / Inventaris Pos** (seperti HT Motorola CP1660, Senter Taktis, Kunci Gerbang) dan contoh tambah/edit kesiapan unitnya.

8. **Modul Manajemen Petugas & Pengaturan (`http://localhost:3000/petugas` & `/pengaturan`)**
   - Di `/petugas`: tunjukkan daftar personel, peran (`KOMANDAN`/`SATPAM`), pos jaga, dan jadwal shift mingguan.
   - Di `/pengaturan`: tunjukkan konfigurasi instansi/pos aktif/aturan otomatis, lalu klik **ikon Sun/Moon** di header untuk mendemonstrasikan pergantian **Dark Mode ↔ Light Mode** secara instan.

*(Opsional jika dosen meminta melihat implementasi teknis kode/DB:)*
- Tunjukkan `packages/database/prisma/schema.prisma` (5 tabel relasional), `apps/api/src/common/auth.ts` (JWT + `requireRole`), `apps/api/src/modules/laporan.routes.ts` (`buildMatchDetails` untuk *Auto-Match*), dan `apps/web/src/components/shared/SignaturePad.tsx`.

---

## 4. Pengujian Secara Langsung Saat Presentasi (*Live Testing*)

Bagian ini **berbeda dari Demo Fitur**: di sini tim membuktikan bahwa sistem **tahan terhadap input salah, pelanggaran hak akses, dan manipulasi data** sesuai dengan **54 *Test Case*** pada `docs/pengujian/dokumen-test-case-lengkap.md`.

### 4.1 Tips Eksekusi *Live Testing* yang Aman & Efektif
- Buka **Browser DevTools (`F12`) → Tab `Network`** saat menguji agar penguji bisa melihat langsung bukti respons dari server (misalnya `200` = berhasil, `400` = input ditolak, `403` = tidak berhak, `409` = data sudah dikunci, `429` = diblokir sementara), bukan hanya pesan di layar.
- Siapkan 1 jendela **Incognito / Private Window** khusus untuk login sebagai **`SATPAM`** (`agus.setiawan@uin-saizu.ac.id`) agar bisa membandingkan hak akses `KOMANDAN` vs `SATPAM` tanpa bolak-balik logout.

> **PERINGATAN PENTING SAAT UJI SALAH SANDI 5x (`TC-AUTH-06`):**  
> Jangan gunakan akun utama demo (`petugas@uin-saizu.ac.id` atau `agus.setiawan@uin-saizu.ac.id`) saat menguji gagal login 5 kali! Jika terkena kunci sementara 5 menit, Anda tidak bisa login memakai akun tersebut selama presentasi. **Gunakan email asal/dummy** seperti `uji.coba@uin-saizu.ac.id` karena sistem tetap akan memblokirnya setelah 5 kali gagal!

---

### 4.2 Daftar Skenario *Live Testing* Pilihan (8 Skenario Cepat & Mudah Dijelaskan)

| No | ID Test Case | Skenario yang Diuji Secara Langsung | Langkah Cepat Saat Presentasi | Hasil yang Harus Ditunjukkan (Expected Result) |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `TC-SEC-01` | **Cek Koneksi Server & Database** | Buka `http://localhost:4000/api/health` di browser (atau jalankan `npm run typecheck` di terminal). | Muncul status `"ok"` dengan database `"MySQL"` (kode `200`, artinya server & database siap). |
| **2** | `TC-AUTH-05` | **Penolakan Login Akun `CUTI`** | Di `/login` (Incognito), masukkan `hendra.wijaya@uin-saizu.ac.id` + `sentinel123`. | Login ditolak (kode `403`, tidak berhak masuk) dengan pesan akun sedang nonaktif/cuti. |
| **3** | `TC-AUTH-06` | **Blokir Salah Sandi Berulang** | Di `/login`, coba masuk 5x dengan email asal `uji.coba@uin-saizu.ac.id` dan sandi salah, lalu coba ke-6x. | Percobaan 1–5 ditolak karena sandi salah (`401`); percobaan ke-6 langsung diblokir sementara 5 menit (`429`). |
| **4** | `TC-PUB-06` | **Penolakan Upload File Bukan Gambar** | Di `/portal-mahasiswa` modal Lapor Hilang, coba unggah file `.pdf` atau `.txt` lalu kirim. | Sistem menolak unggahan (kode `400`, input tidak valid) karena hanya menerima file gambar JPG/PNG/WEBP maks. 5 MB. |
| **5** | `TC-PEN-07` & `TC-PEN-08` | **Wajib TTD & Penguncian Arsip Penitipan** | (a) Coba verifikasi ambil tanpa menggoreskan TTD. (b) Pada tiket yang sudah `SUDAH_DIAMBIL` (misal `T-022`), tunjukkan tombol edit/hapus terkunci. | Tanpa TTD ditolak (`400`); arsip yang sudah diambil tidak bisa diubah atau dihapus lagi (`409`, data terkunci). |
| **6** | `TC-LAP-05` & `TC-LAP-10` | **Penguncian Detail Laporan & Arsip `SELESAI`** | (a) Buka modal edit laporan di `/laporan` → tunjukkan kolom nama barang/lokasi tidak bisa diubah (hanya status yang aktif). (b) Cek laporan berstatus `SELESAI` (misal `LAP-016`). | Isi laporan terkunci agar bukti tidak dimanipulasi (`403` jika dipaksa di server); laporan `SELESAI` tidak bisa diubah lagi (`409`). |
| **7** | `TC-OPS-03` & `TC-LAP-11` | **Perbedaan Hak Akses `SATPAM` vs `KOMANDAN`** | Login sebagai **`SATPAM`** (`agus.setiawan@uin-saizu.ac.id`) di tab Incognito, buka `/petugas`, `/pengaturan`, dan `/laporan`. | Tombol tambah/hapus petugas, simpan pengaturan, dan hapus laporan tidak muncul untuk `SATPAM` (server juga menolak `403` jika dipaksa). |
| **8** | `TC-MUT-05` | **Validasi Jumlah Perlengkapan Pos** | Di `/mutasi`, coba tambah/edit perlengkapan dengan `Unit Siap > Total Unit` (misal `Total: 2`, `Siap: 5`). | Sistem menolak input yang tidak masuk akal tersebut (kode `400`). |

*(Tambahan opsional jika diminta cek via terminal PowerShell untuk membuktikan endpoint `403` / `409` / `401` secara langsung:)*
```powershell
# Contoh uji TC-AUTH-07: akses endpoint privat tanpa token JWT (harus 401)
Invoke-WebRequest -Uri "http://localhost:4000/api/dashboard/summary" -Method GET

# Contoh uji TC-SEC-02: cek security headers HTTP pada respons API
(Invoke-WebRequest -Uri "http://localhost:4000/api/health" -Method GET).Headers
```

---

## 5. Pemeliharaan (*Maintenance* & Pengembangan Selanjutnya)

### 5.1 Hal yang Masih Perlu Ditingkatkan Saat Ini (Evaluasi Sistem)
Pada tahap presentasi, penting untuk menyampaikan secara jujur bagian mana yang sudah berjalan baik dan bagian mana yang masih menjadi PR pengembangan selanjutnya:

1. **Integrasi Monitoring CCTV Belum Masuk ke Aplikasi:** Mengacu pada rencana awal di SKPL, salah satu kebutuhan pengamanan pos adalah pemantauan kamera CCTV kampus. Pada versi saat ini sistem masih berfokus pada layanan penitipan barang, laporan hilang/temuan, buku mutasi, dan manajemen petugas, sehingga **fitur monitoring kamera CCTV secara langsung belum terintegrasi** ke dalam dashboard SENTINEL.
2. **Penyimpanan Foto & Data Masih Lokal:** Seluruh foto barang titipan maupun barang hilang/temuan masih disimpan di folder komputer/server lokal (`apps/api/uploads`). Jika ruang penyimpanan perangkat lokal penuh atau komputer pos mengalami gangguan, data foto berisiko sulit diakses jika belum di-*backup*.
3. **Belum Ada Notifikasi Otomatis ke Mahasiswa:** Mahasiswa masih harus membuka halaman Portal Mahasiswa untuk mengecek perkembangan laporan atau status penitipan barangnya, karena sistem belum mengirim pemberitahuan otomatis ke WhatsApp atau Email.
4. **Belum Ada *Scan* Kamera QR & Ekspor PDF Resmi:** Tiket penitipan sudah menghasilkan *QR Code*, namun belum dilengkapi fitur *scan* langsung lewat kamera di dashboard petugas. Selain itu, bukti BAST dan jurnal mutasi belum memiliki tombol unduh PDF berformat surat resmi kampus.
5. **Pengecekan & *Backup* Masih Manual:** Pengujian fitur baru dan pencadangan data masih dilakukan secara manual oleh tim pengelola, belum berjalan otomatis secara terjadwal.

---

### 5.2 Rencana Pemeliharaan dan Pengembangan Selanjutnya (*Roadmap*)

Berikut rencana perbaikan dan pengembangan lanjutan agar sistem **SENTINEL** semakin lengkap dan siap dipakai jangka panjang di lingkungan UIN SAIZU Purwokerto:

| Prioritas | Fokus Pengembangan | Rencana Perbaikan / Pengembangan Selanjutnya | Manfaat yang Dirasakan Pengguna |
| :---: | :--- | :--- | :--- |
| **1** | **Integrasi Monitoring CCTV** *(Sesuai SKPL Awal)* | Menghubungkan pantauan kamera CCTV area kampus (gerbang utama, parkiran, gedung fakultas) langsung ke menu khusus di dashboard SENTINEL. | Satpam bisa memantau keamanan kampus dan mengecek rekaman saat ada laporan barang hilang dalam satu aplikasi, tanpa pindah layar atau aplikasi lain. |
| **2** | **Penyimpanan *Cloud* & *Backup* Otomatis** | Memindahkan penyimpanan foto barang dan cadangan data dari penyimpanan lokal ke penyimpanan *cloud* (internet) dengan *backup* harian otomatis. | Data dan foto barang jauh lebih aman, tidak memenuhi memori komputer pos, dan tetap terjaga meski perangkat lokal bermasalah. |
| **3** | **Notifikasi WhatsApp / Email Otomatis** | Menambahkan pengiriman pesan otomatis ke pemilik barang saat fitur *Auto-Match* menemukan kecocokan barang atau saat barang titipan siap diambil. | Mahasiswa tidak perlu mengecek portal berulang kali dan barang temuan bisa segera kembali ke pemiliknya. |
| **4** | **Pemindai QR Code via Kamera Pos** | Menambahkan fitur *scan* QR langsung menggunakan kamera HP/webcam di halaman penitipan untuk membaca tiket `T-XXX` milik mahasiswa. | Proses pengambilan barang di pos menjadi lebih cepat karena petugas tidak perlu mengetik kode tiket secara manual. |
| **5** | **Ekspor PDF Resmi (BAST & Laporan Bulanan)** | Menyediakan tombol unduh dokumen PDF resmi lengkap dengan kop UIN SAIZU, rincian barang, dan tanda tangan digital. | Memudahkan Komandan pos menyusun laporan bulanan dan arsip serah terima resmi untuk pimpinan kampus. |
| **6** | **Pemeliharaan Rutin & Uji Berkala** | Melakukan pengecekan kesehatan sistem, pembaruan keamanan berkala, serta pengujian rutin setiap ada penambahan fitur baru. | Sistem tetap stabil, aman dari gangguan, dan siap digunakan satpam selama 24 jam penuh. |

---

## 6. Bank Pertanyaan Dosen Penguji & Cara Menjawab (Q&A)

1. **Q: Kenapa tidak pakai Google Form atau spreadsheet saja untuk penitipan dan laporan hilang?**
   - **A:** Spreadsheet tidak punya pembagian hak akses antara `SATPAM` dan `KOMANDAN`, tidak bisa membuat tiket QR Code dan tanda tangan digital langsung dalam satu alur, tidak bisa mencocokkan barang hilang dan temuan secara otomatis (*Auto-Match*), serta tidak bisa mengunci isi laporan atau arsip selesai agar tidak diubah sembarangan.

2. **Q: Bagaimana jika ada petugas yang iseng mengubah isi laporan mahasiswa atau menghapus bukti penitipan yang sudah diambil?**
   - **A:** Sistem mencegahnya langsung di server (bukan hanya menyembunyikan tombol di layar). Setelah laporan tercatat, petugas hanya boleh mengubah status perkembangannya saja; kalau ada yang memaksa mengubah nama barang atau lokasi, server langsung menolak. Begitu juga data penitipan yang sudah `SUDAH_DIAMBIL` dan laporan yang sudah `SELESAI`, semuanya terkunci—bahkan Komandan pun tidak bisa menghapus laporan yang sudah `SELESAI`.

3. **Q: Bagaimana cara kerja fitur *Auto-Match*-nya?**
   - **A:** Sistem membandingkan laporan barang `HILANG` dengan seluruh laporan `TEMUAN` yang masih aktif (belum `SELESAI`). Sistem melihat tiga hal: kesamaan **kategori**, kesamaan **lokasi**, dan kemiripan **kata pada nama/deskripsi barang**. Dari situ sistem menghitung nilai kecocokan antara **45% sampai 98%** dan menampilkan maksimal **4 kandidat teratas** beserta alasannya agar satpam cepat memverifikasi.

4. **Q: Bagaimana keamanan login jika ada yang mencoba menebak kata sandi petugas?**
   - **A:** Kata sandi petugas disimpan dalam bentuk terenkripsi (`bcryptjs`), bukan teks biasa. Selain itu, sistem membatasi percobaan gagal login: jika salah sandi sampai **5 kali berturut-turut** pada akun yang sama (atau 20 kali dari perangkat yang sama), akses login otomatis dikunci selama **5 menit**.

5. **Q: Bagaimana jika akun seorang satpam dihapus oleh Komandan, apakah data penitipan dan buku mutasinya ikut hilang?**
   - **A:** Tidak. Aturan di database sudah diatur agar penghapusan akun petugas hanya melepaskan tautan ke akunnya, sedangkan seluruh riwayat penitipan barang dan catatan mutasi yang pernah dibuat petugas tersebut **tetap tersimpan aman** untuk keperluan audit.

6. **Q: Kenapa daftar perlengkapan pos dan pengaturan disimpan dalam satu tabel pengaturan?**
   - **A:** Agar pengaturan operasional pos (seperti daftar pos aktif, format tiket, dan daftar alat jaga di pos) bisa ditambah atau diubah kapan saja secara fleksibel tanpa harus membongkar ulang struktur tabel database utama, sementara jumlah unit perlengkapannya tetap dijaga agar unit siap tidak melebihi total unit.

7. **Q: Kenapa ada fitur Buku Mutasi & Inventaris Pos (`FR-06`) serta Manajemen Petugas & Pengaturan (`FR-07`) padahal tidak ada di SKPL awal?**
   - **A:** Kedua fitur tersebut merupakan **fitur nilai tambah / inovasi pengembangan tim** di luar SKPL awal (*value-added features*). Dalam pengembangan *Agile*, tim melihat bahwa operasional pos satpam di lapangan tidak hanya butuh pencatatan barang titipan dan hilang-temu, tetapi juga perlu buku serah terima antar-shift, pengecekan perlengkapan pos, serta pengaturan jadwal petugas dan sistem. Dengan tambahan inovasi ini, SENTINEL menjadi solusi pos satpam yang utuh dan siap pakai, sementara fitur SKPL yang belum sempat masuk (monitoring CCTV) ditempatkan secara jelas di *roadmap* pengembangan lanjutan.

8. **Q: Di SKPL awal ada rencana monitoring CCTV, kenapa di aplikasi sekarang belum ada?**
   - **A:** Pada versi saat ini, tim memprioritaskan layanan yang paling mendesak dan bisa langsung dipakai tanpa ketergantungan perangkat keras, yaitu portal mahasiswa, penitipan barang (QR + tanda tangan digital), laporan hilang-temuan (*Auto-Match* + BAST), dan operasional pos. Integrasi *live* CCTV membutuhkan akses langsung ke jaringan internal, perangkat NVR, serta izin dari pengelola jaringan kampus UIN SAIZU, plus server khusus untuk aliran video. Oleh karena itu, integrasi monitoring CCTV ditempatkan sebagai **Prioritas 1 pada tahap Pemeliharaan & Pengembangan Selanjutnya (*Roadmap*)**.

---

## 7. Saran Pembagian Peran Bicara Tim (6 Orang)

Agar presentasi kompak dan semua anggota menguasai bagian masing-masing:
- **Alif 'Abdulqohhar (*PM & System Analyst*):** Pembukaan, menjelaskan **Indikator 1 (Analisis Kebutuhan: Masalah Manual Saat Ini, Kebutuhan 3 Pengguna, dan Daftar Fitur Utama)** serta memandu jalannya presentasi.
- **Cahyo Aji Saputra (*Frontend & UI/UX*):** Menjelaskan **Indikator 2 (Desain: Wireframe, Mockup Figma, Alasan *Dark/Light Mode*, *Sidebar*, Warna Status, Tanda Tangan Digital, dan QR Code)** sekaligus mengoperasikan browser saat demo tampilan.
- **Setia Sirajan Munawar (*Backend & Security*):** Menjelaskan **Indikator 3 (Implementasi Sistem: Cara Kerja Web, Server & Database, Fitur *Auto-Match*, BAST, Pembagian Hak Akses, dan Penguncian Arsip)** bersama demo alur inti.
- **Fauzan Burhan Panuntun (*Database Engineer*):** Menjelaskan struktur 5 tabel database (`officers`, `custody_items`, `item_reports`, `mutation_logs`, `app_settings`), bagaimana riwayat tetap aman saat petugas dihapus, dan persiapan database lokal.
- **Hilmy Atila Rafif (*DevOps & Maintenance Engineer*):** Menjelaskan cara menjalankan aplikasi/deployment serta **Indikator 5 (Pemeliharaan & Roadmap: integrasi monitoring CCTV sesuai SKPL awal, migrasi penyimpanan lokal ke *cloud* & *backup* otomatis, notifikasi WhatsApp/Email, scan QR kamera, cetak PDF resmi, dan pemeliharaan berkala)**.
- **M. Syahrul Ramadan (*QA & Technical Writer*):** Memimpin **Indikator 4 (Pengujian Langsung Saat Presentasi: 8 Skenario Uji Positif & Negatif)** serta menutup presentasi dengan kesimpulan.
