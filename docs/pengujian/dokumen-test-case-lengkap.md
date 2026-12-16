## HALAMAN SAMPUL (COVER)

**DOKUMEN PENGUJIAN PERANGKAT LUNAK (TEST CASE) SISTEM INFORMASI KEAMANAN KAMPUS DAN LAYANAN TERPADU POS SATPAM "SENTINEL" DI UIN PROF. K.H. SAIFUDDIN ZUHRI PURWOKERTO**

**PENGUJIAN SISTEM MATA KULIAH PENGEMBANGAN PERANGKAT LUNAK**

`[GAMBAR_PNG: docs/implementasi/Logo UIN.png]`

Disusun untuk Memenuhi Persyaratan Tugas Mata Kuliah Pengembangan Perangkat Lunak

**Dosen Pengampu:**  
Iif Alfiatul Mukaromah, S.Pd., M.Kom.

**Disusun Oleh:**
1. Alif 'Abdulqohhar (244110601005)
2. Cahyo Aji Saputra (244110601014)
3. Fauzan Burhan Panuntun (244110601021)
4. Hilmy Atila Rafif (244110601025)
5. M. Syahrul Ramadan (244110601029)
6. Setia Sirajan Munawar (244110601047)

**PROGRAM STUDI INFORMATIKA**  
**FAKULTAS SAINS DAN TEKNOLOGI**  
**UNIVERSITAS ISLAM NEGERI PROF. K.H. SAIFUDDIN ZUHRI PURWOKERTO**  
**2026**

---

# Dokumen Test Case Lengkap — Sistem Informasi SENTINEL
**Proyek:** Rancang Bangun Sistem Informasi Keamanan Kampus dan Layanan Terpadu Pos Satpam "SENTINEL" di UIN Prof. K.H. Saifuddin Zuhri Purwokerto  
**Total Skenario Uji:** 54 *Test Case* (`TC-AUTH-01` s.d. `TC-SEC-03`)  
**Cakupan:** Pengujian Fungsional (*Black-Box*), Otorisasi Peran (*RBAC*), Validasi Input/Berkas, Integritas Arsip, dan Keamanan API.

> **Petunjuk Penggunaan:** Kolom *Actual Result* dan *Status (`Pass`/`Fail`)* disediakan dalam format siap isi saat eksekusi uji langsung pada aplikasi (`npm run dev`), sehingga hasil pengamatan tim tercatat secara objektif.

---

## 1. Modul Autentikasi & Manajemen Sesi (`TC-AUTH`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-AUTH-01` | `FR-01.1` | Login Komandan dengan Email valid | Akun `petugas@uin-saizu.ac.id` (`KOMANDAN`, `AKTIF`) ada di DB | Buka `/login`, isi identifier `petugas@uin-saizu.ac.id`, password `sentinel123`, klik Masuk | API mengembalikan `200 OK` berisi token JWT (`8h`) dan profil `KOMANDAN`; browser diarahkan ke `/dashboard` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-02` | `FR-01.1` | Login Satpam menggunakan NRP (`employeeCode`) | Akun `NRP 0114` (`SATPAM`, `AKTIF`) ada di DB | Buka `/login`, isi identifier `NRP 0114`, password `sentinel123`, klik Masuk | API mengembalikan `200 OK`, token JWT tersimpan di `localStorage`, diarahkan ke `/dashboard` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-03` | `FR-01.1`, `NFR-04` | Validasi input login kosong | Berada di `/login` | Kosongkan identifier atau password, klik Masuk | Validasi form / Zod menolak dengan `400 Bad Request` dan pesan wajib diisi | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-04` | `FR-01.1`, `NFR-01` | Login dengan kata sandi salah | Akun aktif tersedia | Isi `petugas@uin-saizu.ac.id` dengan password `salah123` | API mengembalikan `401 Unauthorized` dengan pesan *"Email/NRP atau kata sandi salah."* | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-05` | `FR-01.2` | Login dengan akun berstatus `CUTI` | Akun `hendra.wijaya@uin-saizu.ac.id` berstatus `CUTI` | Isi `hendra.wijaya@uin-saizu.ac.id` dan `sentinel123`, klik Masuk | API menolak dengan `403 Forbidden` dan pesan akun sedang nonaktif/cuti | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-06` | `NFR-02` | Proteksi *brute-force* (5x gagal per akun) | Belum terkena *lockout* | Lakukan 5 kali login gagal berturut-turut pada email yang sama, lalu coba ke-6 kalinya | Percobaan ke-6 ditolak `429 Too Many Requests` beserta header `Retry-After` selama 5 menit | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-07` | `FR-01.3` | Verifikasi sesi aktif (`/api/auth/me`) & akses tanpa token | User belum login / token dihapus | Akses `GET /api/dashboard/summary` tanpa header `Authorization`, lalu uji dengan token valid ke `GET /api/auth/me` | Tanpa token: `401 Unauthorized` & redirect `/login`; dengan token valid: `200 OK` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-AUTH-08` | `FR-01.4`, `NFR-01` | Logout & revokasi token (`jti`) | Petugas sedang login | Klik Keluar (`POST /api/auth/logout`), lalu coba pakai ulang token lama ke `GET /api/auth/me` | Logout `200 OK`; pemakaian ulang token lama ditolak `401` (*"Sesi telah diakhiri"*) | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 2. Modul Portal Publik & Layanan Mahasiswa (`TC-PUB`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-PUB-01` | `FR-02.1` | Akses Landing Page (`/`) tanpa login | Server web aktif | Buka `http://localhost:3000/` pada browser *incognito* | Halaman tampil lengkap berisi info layanan, alur, Pos Utama, tombol Portal Mahasiswa & Login | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PUB-02` | `FR-02.2` | Tampil etalase barang temuan di Portal Mahasiswa | Ada data `TEMUAN` berstatus `DITEMUKAN`/`DIPROSES` | Buka `/portal-mahasiswa` | Memanggil `GET /api/public/summary`, menampilkan maks. 6 barang temuan terbaru | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PUB-03` | `FR-02.3` | Pelacakan status barang dengan kata kunci cocok | Data `T-024` / `LAP-019` ada di DB | Masukkan kata kunci `T-024` atau `Vario` pada kolom cari, tekan Cari | `GET /api/public/track?q=...` mengembalikan daftar penitipan & laporan yang cocok | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PUB-04` | `FR-02.3` | Pelacakan dengan kata kunci kosong / tidak ditemukan | Berada di `/portal-mahasiswa` | Cari kata kunci `XYZ999TIDAKADA` atau string kosong | Mengembalikan array kosong `custody: [], reports: []` tanpa error server | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PUB-05` | `FR-02.4`, `NFR-04` | Pengajuan laporan hilang mandiri + foto JPG valid | Berada di `/portal-mahasiswa` | Buka form lapor, isi nama, kategori, nama barang, lokasi, lampirkan foto `.jpg` (< 5 MB), kirim | `POST /api/public/report` mengembalikan `201 Created`, kode `LAP-XXX` & status `MENUNGGU`; foto tersimpan di `uploads/` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PUB-06` | `FR-02.4`, `NFR-04` | Penolakan laporan mandiri jika field wajib kosong / file non-gambar | Berada di `/portal-mahasiswa` | Kirim form tanpa `locationNote` atau unggah berkas `.pdf` / `.exe` | API menolak dengan `400 Bad Request` dan pesan validasi yang sesuai | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 3. Modul Dashboard Operasional Petugas (`TC-DASH`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-DASH-01` | `FR-03.1` | Memuat ringkasan metrik keamanan *real-time* | Login sebagai `SATPAM` / `KOMANDAN` | Buka `/dashboard` | `GET /api/dashboard/summary` mengembalikan `200 OK` dengan hitungan `activeOfficers`, `custodyActive`, `custodyReady`, `openReports`, `inProgressReports` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-DASH-02` | `FR-03.2` | Tampilan aktivitas terbaru & modal detail | Ada data penitipan dan laporan | Lihat daftar aktivitas terbaru di `/dashboard`, lalu klik salah satu item | Menampilkan 2 penitipan terbaru & 1 laporan terbaru serta membuka modal detail | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 4. Modul Penitipan Barang (`TC-PEN`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-PEN-01` | `FR-04.1` | Daftar, filter status, dan pencarian penitipan | Login sebagai petugas | Buka `/penitipan`, pilih filter `DITITIPKAN`, ketik kata kunci nama barang/kode tiket | Daftar terfilter akurat sesuai status dan kata kunci; statistik status diperbarui | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-02` | `FR-04.2` | Mencatat penitipan baru dengan data lengkap + foto | Login sebagai petugas | Klik Tambah, isi pemilik, NIM/identitas, HP, barang, rak, catatan, unggah foto PNG (< 5 MB), simpan | `POST /api/penitipan` menghasilkan `201 Created`, kode tiket `T-XXX` otomatis, `officerId` terisi petugas login | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-03` | `FR-04.2`, `NFR-04` | Validasi field wajib kosong & file melebihi 5 MB | Login sebagai petugas | Kirim form tanpa `ownerName` atau unggah gambar > 5 MB | API mengembalikan `400 Bad Request` dengan pesan validasi | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-04` | `FR-04.3` | Pembuatan *QR Code* tiket penitipan | Ada tiket penitipan aktif | Buka detail/modal QR tiket pada `/penitipan` | Komponen `QRCodeSVG` merender QR Code unik berisi kode tiket `T-XXX` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-05` | `FR-04.4` | Ubah status penitipan menjadi `SIAP_DIAMBIL` | Item berstatus `DITITIPKAN` | Edit item dan ubah status ke `SIAP_DIAMBIL`, simpan | `PATCH /api/penitipan/:id` mengembalikan `200 OK`, status berubah menjadi `SIAP_DIAMBIL` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-06` | `FR-04.5` | Verifikasi pengambilan dengan tanda tangan digital | Item berstatus `DITITIPKAN`/`SIAP_DIAMBIL` | Buka verifikasi pengambilan, goreskan tanda tangan di `SignaturePad`, konfirmasi | `POST /api/penitipan/:id/verify-pickup` mengembalikan `200 OK`, status `SUDAH_DIAMBIL`, `signatureUrl` & `pickedUpAt` tercatat | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-07` | `FR-04.5` | Penolakan verifikasi pengambilan tanpa tanda tangan | Item aktif tersedia | Kirim permintaan `verify-pickup` dengan `signatureUrl` kosong | API menolak dengan `400 Bad Request` (*"Tanda tangan digital wajib diisi"*) | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-08` | `NFR-05` | Penguncian edit & verifikasi ulang pada status `SUDAH_DIAMBIL` | Item berstatus `SUDAH_DIAMBIL` | Coba `PATCH /api/penitipan/:id` atau `verify-pickup` ulang | API menolak dengan `409 Conflict` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-PEN-09` | `FR-04.4`, `NFR-05` | Hapus penitipan aktif vs penolakan hapus arsip `SUDAH_DIAMBIL` | Ada 1 item `DITITIPKAN` & 1 item `SUDAH_DIAMBIL` | Hapus item `DITITIPKAN`, lalu coba hapus item `SUDAH_DIAMBIL` | Item aktif terhapus (`200 OK`); item `SUDAH_DIAMBIL` ditolak (`409 Conflict`) | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 5. Modul Laporan Hilang & Temuan, *Auto-Match*, dan BAST (`TC-LAP`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-LAP-01` | `FR-05.1` | Daftar, filter jenis (`HILANG`/`TEMUAN`), dan pencarian laporan | Login sebagai petugas | Buka `/laporan`, pilih tab filter `TEMUAN`, masukkan kata kunci | Menampilkan hanya laporan `TEMUAN` sesuai kata kunci beserta statistik `open/found/claimed` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-02` | `FR-05.2` | Membuat laporan `TEMUAN` baru dari dashboard | Login sebagai petugas | Klik Buat Laporan, pilih `TEMUAN`, isi pelapor, barang, lokasi, unggah foto, simpan | `POST /api/laporan` mengembalikan `201 Created`, kode `LAP-XXX`, status default `DITEMUKAN` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-03` | `FR-05.2` | Validasi laporan baru jika data wajib kosong | Login sebagai petugas | Kirim form laporan tanpa `itemName` atau `locationNote` | API mengembalikan `400 Bad Request` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-04` | `FR-05.3` | Pembaruan status laporan aktif (`MENUNGGU` → `DIPROSES`) | Laporan belum `SELESAI` | Ubah hanya status laporan ke `DIPROSES`, simpan | `PATCH /api/laporan/:id` mengembalikan `200 OK`, status terbarui menjadi `DIPROSES` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-05` | `FR-05.3`, `NFR-05` | Penolakan pengubahan detail isi laporan yang sudah tercatat | Laporan tercatat ada di DB | Kirim `PATCH /api/laporan/:id` dengan mengubah `itemName` atau `locationNote` | API menolak dengan `403 Forbidden` (*"Isi laporan yang sudah tercatat tidak dapat diubah..."*) | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-06` | `FR-05.4` | Menjalankan *Auto-Match* pada laporan `HILANG` | Ada laporan `HILANG` & `TEMUAN` dengan kategori/kata mirip | Klik *Auto-Match* (`GET /api/laporan/:id/auto-match`) | Mengembalikan `200 OK` berisi maks. 4 kandidat lawan jenis (`TEMUAN`), skor `45–98%`, dan daftar alasan (`Kategori`, `Lokasi`, kata kunci) | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-07` | `FR-05.4` | Penolakan *Auto-Match* pada laporan berstatus `SELESAI` | Laporan berstatus `SELESAI` | Panggil `GET /api/laporan/:id/auto-match` | API menolak dengan `409 Conflict` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-08` | `FR-05.5` | Pengesahan BAST dengan identitas penerima & TTD digital | Laporan belum `SELESAI` | Buka modal BAST, isi nama penerima, NIM/KTP, goreskan TTD di `SignaturePad`, sahkan | `POST /api/laporan/:id/bast` mengembalikan `200 OK`, nomor `BAST-LAP-XXX`, status menjadi `SELESAI`, `handedOverAt` tercatat | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-09` | `FR-05.5` | Penolakan pengesahan BAST tanpa TTD / identitas penerima | Laporan belum `SELESAI` | Kirim `POST /api/laporan/:id/bast` dengan `signatureUrl` atau `recipientIdNo` kosong | API mengembalikan `400 Bad Request` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-10` | `NFR-05` | Penguncian pengubahan status & BAST ulang pada laporan `SELESAI` | Laporan sudah `SELESAI` | Coba `PATCH /api/laporan/:id` atau `POST /api/laporan/:id/bast` lagi | API menolak dengan `409 Conflict` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-LAP-11` | `FR-05.6`, `NFR-03` | RBAC hapus laporan: `SATPAM` ditolak, `KOMANDAN` diizinkan (jika belum `SELESAI`) | Ada laporan aktif & laporan `SELESAI` | Login `SATPAM` coba `DELETE /api/laporan/:id`; login `KOMANDAN` hapus laporan aktif lalu coba hapus laporan `SELESAI` | `SATPAM` ditolak `403`; `KOMANDAN` berhasil hapus aktif (`200 OK`), ditolak `409` untuk laporan `SELESAI` | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 6. Modul Buku Mutasi Shift & Inventaris Pos (`TC-MUT`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-MUT-01` | `FR-06.1` | Memuat daftar log mutasi & inventaris pos | Login sebagai petugas | Buka `/mutasi` (`GET /api/mutasi`) | Mengembalikan `200 OK` berisi daftar `logs` terurut terbaru & `inventory` pos | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-02` | `FR-06.1` | Mencatat log mutasi shift baru | Login sebagai `Agus Setiawan` | Isi shift, label badge, judul aktivitas, catatan, simpan | `POST /api/mutasi` mengembalikan `201 Created`, `officerName` otomatis terisi `"Agus Setiawan"` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-03` | `FR-06.1` | Validasi log mutasi tanpa judul aktivitas | Login sebagai petugas | Kirim `POST /api/mutasi` dengan `activityTitle` kosong | API menolak dengan `400 Bad Request` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-04` | `FR-06.2` | Menambah item inventaris pos baru | Login sebagai petugas | Tambah perlengkapan pos (`name`, `status`, `totalUnits: 4`, `readyUnits: 3`) | `POST /api/mutasi/inventory` mengembalikan `201 Created` dan tersimpan pada `pos_inventory` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-05` | `FR-06.2` | Validasi unit inventaris (`readyUnits > totalUnits` / `< 1`) | Login sebagai petugas | Kirim `POST /api/mutasi/inventory` dengan `totalUnits: 2`, `readyUnits: 5` | API menolak dengan `400 Bad Request` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-06` | `FR-06.2` | Memperbarui data inventaris pos | Ada item inventaris | Kirim `PATCH /api/mutasi/inventory/:id` mengubah jumlah unit siap/status | Mengembalikan `200 OK` dengan item terbarui | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-MUT-07` | `FR-06.2` | Menghapus item inventaris pos | Ada item inventaris | Kirim `DELETE /api/mutasi/inventory/:id` | Mengembalikan `200 OK` (`deleted: true`); item hilang dari daftar | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 7. Modul Manajemen Petugas, Pengaturan & UI (`TC-OPS`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-OPS-01` | `FR-07.1` | Melihat daftar personel & jadwal shift mingguan | Login `SATPAM` / `KOMANDAN` | Buka `/petugas` (`GET /api/petugas`) | Mengembalikan `200 OK` tanpa field `passwordHash`; jadwal mingguan tampil sesuai regu/status | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-02` | `FR-07.2`, `NFR-03` | Tambah petugas baru oleh `KOMANDAN` | Login sebagai `KOMANDAN` | Isi NRP, nama, email, role `SATPAM`, shift, pos, simpan | `POST /api/petugas` mengembalikan `201 Created`, password ter-hash `bcryptjs` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-03` | `FR-07.2`, `NFR-03` | Penolakan tambah/ubah/hapus petugas oleh `SATPAM` | Login sebagai `SATPAM` | Coba akses `POST`/`PATCH`/`DELETE /api/petugas` | API menolak seluruh permintaan dengan `403 Forbidden` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-04` | `FR-07.2` | Ubah status petugas menjadi `CUTI` oleh `KOMANDAN` | Login sebagai `KOMANDAN` | Edit salah satu `SATPAM`, ubah status ke `CUTI`, simpan | `PATCH /api/petugas/:id` mengembalikan `200 OK`; akun tersebut ditolak saat mencoba login | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-05` | `FR-07.2` | Hapus data petugas oleh `KOMANDAN` & cek integritas FK | Petugas punya riwayat penitipan | Hapus petugas via `DELETE /api/petugas/:id`, lalu cek riwayat penitipan terkait | Petugas terhapus (`200 OK`), data penitipan tetap aman (`officerId` menjadi `null`) | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-06` | `FR-07.3`, `NFR-03` | Simpan pengaturan aplikasi oleh `KOMANDAN` | Login sebagai `KOMANDAN` | Buka `/pengaturan`, ubah nama pos/aturan, klik Simpan | `PUT /api/settings` mengembalikan `200 OK` dan merekam `lastSavedBy` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-07` | `FR-07.3`, `NFR-03` | Penolakan simpan pengaturan oleh `SATPAM` | Login sebagai `SATPAM` | Kirim `PUT /api/settings` | API menolak dengan `403 Forbidden` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-OPS-08` | `FR-07.3`, `NFR-07` | Pengalihan tema Dark / Light Mode & persistensi | Berada di halaman mana pun | Klik tombol ikon Sun/Moon di header, lalu refresh halaman | Kelas `dark`/`light` pada `<html>` berubah dan preferensi bertahan di `localStorage` | `[Isi saat uji]` | `[ ] Pass / Fail` |

---

## 8. Modul Keamanan HTTP, CORS & Kesehatan Layanan (`TC-SEC`)

| ID | Ref FR/NFR | Skenario Uji | Precondition | Langkah & Data Input | Expected Result | Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-SEC-01` | `NFR-06` | Pemeriksaan *Health Check* API | Server API & MySQL aktif | Akses `GET http://localhost:4000/api/health` | Mengembalikan `200 OK` `{status: "ok", service: "SENTINEL API", database: "MySQL"}` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-SEC-02` | `NFR-06` | Verifikasi *Security Headers* HTTP respons API | Server API aktif | Periksa header respons dari endpoint API apa pun | Header `X-Powered-By` tidak ada; terdapat `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` | `[Isi saat uji]` | `[ ] Pass / Fail` |
| `TC-SEC-03` | `NFR-04` | Validasi parameter ID rute non-numerik / negatif | Login sebagai petugas | Akses `PATCH /api/penitipan/abc` atau `DELETE /api/laporan/-1` | `parsePositiveIntId` menolak dengan `400 Bad Request` | `[Isi saat uji]` | `[ ] Pass / Fail` |
