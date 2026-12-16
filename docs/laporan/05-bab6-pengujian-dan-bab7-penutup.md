# Draf Tahap 5 — Bab VI, Bab VII, Daftar Pustaka, dan Lampiran

---

## BAB VI — PENGUJIAN SISTEM

### A. Strategi dan Metode Pengujian

Penjaminan mutu perangkat lunak **SENTINEL** dilakukan melalui tiga lapisan pengujian:
1. **Verifikasi Statis dan *Build*:** Memastikan tidak ada kesalahan tipe data TypeScript pada sisi *frontend* maupun *backend* menggunakan `npm run typecheck` (terverifikasi lulus dengan `0` error pada paket `@sentinel/api` dan `@sentinel/web`), pemeriksaan gaya kode melalui `npm run lint`, serta validasi kompilasi produksi melalui `npm run build`.
2. **Pengujian Fungsional (*Black-Box Testing*):** Menguji seluruh skenario masukan dan keluaran aplikasi melalui antarmuka web dan endpoint REST API berdasarkan spesifikasi kebutuhan pada Bab III tanpa bergantung pada struktur internal kode.
3. **Pengujian Keamanan & Integritas Data:** Memverifikasi mekanisme otentikasi JWT, revokasi token *logout*, proteksi *brute-force* (`429`), pembatasan hak akses `KOMANDAN` vs `SATPAM` (`403`), validasi berkas unggahan (`400`), serta penguncian arsip transaksi selesai (`409`).

### B. Ringkasan Cakupan *Test Case* Seluruh Sistem

Seluruh rencana uji dirumuskan menjadi **54 skenario *test case*** yang dipetakan langsung ke *Requirements Traceability Matrix* (RTM) pada Bab III Sub-bab D. Dokumen *test case* terperinci tersedia secara lengkap pada berkas terpisah `docs/pengujian/dokumen-test-case-lengkap.md` (yang juga diekspor sebagai lampiran mandiri). Ringkasan cakupan per modul disajikan pada Tabel 6.1:

**Tabel 6.1** Rekapitulasi Cakupan *Test Case* Sistem SENTINEL

| No | Modul / Kelompok Uji | Rentang ID *Test Case* | Jumlah Skenario | Fokus Pengujian Utama |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Autentikasi & Sesi | `TC-AUTH-01` s.d. `TC-AUTH-08` | 8 | Login Email/NRP, validasi kosong, akun `CUTI`, *lockout* 5x (`429`), verifikasi `/me`, logout & revokasi `jti`. |
| 2 | Portal Publik & Mahasiswa | `TC-PUB-01` s.d. `TC-PUB-06` | 6 | Landing page, etalase temuan, pelacakan barang, lapor hilang mandiri + upload foto, validasi payload. |
| 3 | Dashboard Operasional | `TC-DASH-01` s.d. `TC-DASH-02` | 2 | Metrik operasional *real-time*, aktivitas terbaru, dan modal detail transaksi. |
| 4 | Penitipan Barang | `TC-PEN-01` s.d. `TC-PEN-09` | 9 | Filter/cari, tambah (`T-XXX`) + foto, QR Code, ubah status, verifikasi ambil + TTD, kunci status `SUDAH_DIAMBIL` (`409`). |
| 5 | Laporan, *Auto-Match* & BAST | `TC-LAP-01` s.d. `TC-LAP-11` | 11 | Filter/cari, buat (`LAP-XXX`), ubah status, kunci detail (`403`), *Auto-Match* (skor 45–98%), BAST + TTD, hapus khusus `KOMANDAN`. |
| 6 | Mutasi Shift & Inventaris Pos | `TC-MUT-01` s.d. `TC-MUT-07` | 7 | Riwayat mutasi, catat mutasi terkait petugas login, CRUD inventaris pos + validasi `readyUnits <= totalUnits`. |
| 7 | Petugas, Pengaturan & UI | `TC-OPS-01` s.d. `TC-OPS-08` | 8 | Jadwal shift, RBAC CRUD petugas (`KOMANDAN`), integritas `ON DELETE SET NULL`, simpan pengaturan, *Dark/Light Mode*. |
| 8 | Keamanan HTTP & Validasi ID | `TC-SEC-01` s.d. `TC-SEC-03` | 3 | Endpoint `/api/health`, *security headers* HTTP, dan validasi ID numerik positif. |
| **Total** | **Seluruh Modul Sistem** | **`TC-AUTH-01` – `TC-SEC-03`** | **54** | **Mencakup seluruh butir `FR-01`–`FR-07` dan `NFR-01`–`NFR-07`** |

*(Tabel lengkap 54 Test Case beserta prasyarat, langkah uji, input, hasil yang diharapkan, dan kolom hasil eksekusi dilampirkan pada **Lampiran C** laporan ini serta tersedia pada dokumen terpisah `Dokumen_Test_Case_Lengkap_SENTINEL.docx`.)*

### C. Evaluasi Sistem dan Keterbatasan Teknis

Berdasarkan hasil inspeksi arsitektur dan implementasi sistem saat ini, terdapat beberapa keterbatasan teknis yang dicatat secara objektif sebagai bahan evaluasi:
1. **Belum Tersedia *Automated Test Suite*:** Proyek saat ini mengandalkan pengecekan statis TypeScript (`tsc --noEmit`), *build verification*, dan pengujian fungsional manual (*black-box* UAT), belum memiliki *unit/integration test* otomatis berbasis Vitest/Jest maupun pengujian *end-to-end* berbasis Playwright.
2. **Penyimpanan *In-Memory* untuk Revokasi Token dan *Rate Limiter*:** Daftar token yang dicabut (`revokedTokens`) dan pencatat gagal login (`accountAttempts`, `ipAttempts`) masih disimpan di memori proses Node.js, sehingga akan ter-reset apabila server *restart* dan belum mendukung berbagi *state* antar-banyak *instance* server.
3. **Penyimpanan Berkas Lokal:** Foto barang unggahan tersimpan di direktori lokal `apps/api/uploads` (memerlukan volume persisten saat dijalankan di kontainer Docker).

---

## BAB VII — PENUTUP

### A. Kesimpulan

Berdasarkan seluruh tahapan perancangan, implementasi, dan penyusunan pengujian yang telah dilakukan, dapat disimpulkan bahwa:
1. Sistem informasi layanan keamanan kampus **SENTINEL** berhasil dirancang dan dibangun dengan arsitektur *monorepo* (*Next.js 15*, *Express TypeScript*, dan *MySQL + Prisma ORM*) untuk mendigitalisasi layanan Pos Satpam UIN Prof. K.H. Saifuddin Zuhri Purwokerto secara terpadu.
2. Penerapan model pengembangan **Agile** terbukti efektif mengakomodasi penyempurnaan kebutuhan di tengah proses pengerjaan, seperti penguncian detail isi laporan agar tidak dapat dimanipulasi, penambahan fitur *Auto-Match*, penerbitan tiket *QR Code*, kanvas tanda tangan digital (`SignaturePad`), serta pengelolaan inventaris pos dinamis.
3. Seluruh kebutuhan fungsional (`FR-01` s.d. `FR-07`) dan non-fungsional (`NFR-01` s.d. `NFR-07`) telah dipetakan secara konsisten melalui *Requirements Traceability Matrix* (RTM), dimodelkan ke dalam DFD Level 0 & 1, diagram UML lengkap, ERD (CDM & PDM), serta diverifikasi rancangannya menggunakan **54 *test case*** menyeluruh.

### B. Saran Pengembangan Selanjutnya

Untuk pengembangan sistem **SENTINEL** pada iterasi berikutnya, disarankan beberapa peningkatan berikut:
1. Menambahkan rangkaian pengujian otomatis (*automated unit, integration, dan E2E testing*) ke dalam skrip CI/CD repositori.
2. Memindahkan penyimpanan daftar revokasi token JTI dan *rate limiter* login ke **Redis** agar tetap persisten saat *restart* dan siap untuk arsitektur *multi-instance*.
3. Memigrasikan penyimpanan unggahan foto ke layanan *object storage* (seperti MinIO atau Amazon S3) serta menambahkan notifikasi otomatis (WhatsApp/Email) kepada mahasiswa ketika fitur *Auto-Match* menemukan kecocokan barang hilang.

---

## DAFTAR PUSTAKA

*(Sesuaikan/tambahkan referensi buku PPL dan dokumentasi resmi yang dipakai selama perkuliahan.)*
1. Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill Education.
2. Sommerville, I. (2016). *Software Engineering* (10th ed.). Pearson.
3. Next.js Documentation. (2025). *App Router Architecture*. Vercel. https://nextjs.org/docs
4. Prisma Documentation. (2025). *Prisma ORM & MySQL Connector*. Prisma Data, Inc. https://www.prisma.io/docs
5. Express.js Documentation. (2025). *Routing and Middleware Guide*. OpenJS Foundation. https://expressjs.com

---

## LAMPIRAN

### Lampiran A — Panduan Instalasi dan Penggunaan Singkat
Merujuk pada berkas [README.md](file:///D:/Documents/UIN%20Saizu/INFA/Matkul/Pengembangan%20Perangkat%20Lunak/Sentinel/README.md):
1. Pastikan MySQL aktif pada port `3306` dan berkas `.env` telah disesuaikan dari `.env.example`.
2. Jalankan `npm install`, `npm run db:generate`, `npm run db:push`, dan `npm run db:seed`.
3. Jalankan `npm run dev` untuk mengaktifkan *frontend* (`http://localhost:3000`) dan *backend* (`http://localhost:4000`).
4. Akun demo awal hasil *seeding*: Komandan (`petugas@uin-saizu.ac.id` / `sentinel123`) dan Satpam (`agus.setiawan@uin-saizu.ac.id` / `sentinel123`).

### Lampiran B — Daftar Berkas Desain dan Dokumen *Test Case* Terpisah
1. DFD Level 0 & Level 1: `docs/desain/01-dfd-level-0-dan-1.md` & `docs/desain/drawio/dfd-level-0-dan-1.drawio`
2. ERD (CDM & PDM) + Kamus Data: `docs/desain/02-erd-cdm-dan-pdm.md` & `docs/desain/drawio/erd-cdm-dan-pdm.drawio`
3. Diagram UML Lengkap: `docs/desain/03-uml-diagrams.md` & `docs/desain/drawio/uml-diagrams.drawio`
4. Wireframe & Mockup (Figma Export): `docs/desain/04-wireframe-dan-mockup.md` & `docs/desain/figma/`
5. Dokumen Test Case Lengkap (54 Skenario): `docs/pengujian/dokumen-test-case-lengkap.md`
