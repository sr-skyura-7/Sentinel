# Dokumen Desain Terpisah — Data Flow Diagram (DFD) Level 0 dan Level 1
**Sistem:** SENTINEL (Sistem Keamanan & Layanan Satpam UIN SAIZU Purwokerto)

---

## 1. DFD Level 0 (*Context Diagram*)

DFD Level 0 menggambarkan sistem **SENTINEL** sebagai satu proses tunggal yang berinteraksi dengan tiga entitas eksternal utama: **Mahasiswa / Publik**, **Petugas (`SATPAM`)**, dan **Komandan (`KOMANDAN`)**.

```mermaid
flowchart LR
    MHS["Mahasiswa / Publik"]
    STP["Petugas (SATPAM)"]
    KMD["Komandan (KOMANDAN)"]
    SYS(("0.0\nSistem Informasi\nSENTINEL"))

    MHS -->|"Query pencarian barang,\nData laporan hilang & foto"| SYS
    SYS -->|"Daftar barang temuan,\nStatus pelacakan & kode LAP-XXX"| MHS

    STP -->|"Kredensial login, Data penitipan,\nTTD ambil, Data laporan, BAST,\nLog mutasi & inventaris pos"| SYS
    SYS -->|"Token sesi, Dashboard metrik,\nTiket & QR Code, Hasil Auto-Match,\nNomor BAST & riwayat mutasi"| STP

    KMD -->|"Kredensial login, CRUD akun petugas,\nHapus laporan aktif, Pengaturan sistem,\nSeluruh input operasional pos"| SYS
    SYS -->|"Token sesi, Laporan metrik & audit,\nDaftar personel & jadwal shift,\nKonfirmasi konfigurasi sistem"| KMD
```

### Penjelasan Aliran Data DFD Level 0
1. **Mahasiswa / Publik ↔ Sistem SENTINEL:**
   - *Input:* Kata kunci pencarian (`q`), formulir laporan kehilangan mandiri beserta foto opsional (`multipart/form-data`).
   - *Output:* Etalase 6 barang temuan terbaru (`DITEMUKAN`/`DIPROSES`), hasil pencarian status penitipan dan laporan, serta kode laporan `LAP-XXX`.
2. **Petugas (`SATPAM`) ↔ Sistem SENTINEL:**
   - *Input:* Email/NRP & kata sandi, data barang titipan & foto, tanda tangan digital pengambilan, laporan hilang/temuan, pembaruan status, permintaan *Auto-Match*, data penerima & tanda tangan BAST, log mutasi shift, serta CRUD inventaris pos.
   - *Output:* Token JWT & profil sesi, ringkasan dashboard, tiket `T-XXX` + QR Code, kandidat skor *Auto-Match*, nomor `BAST-LAP-XXX`, serta daftar mutasi & perlengkapan pos.
3. **Komandan (`KOMANDAN`) ↔ Sistem SENTINEL:**
   - *Input:* Seluruh input operasional seperti `SATPAM`, ditambah data tambah/ubah/hapus petugas, permintaan hapus laporan aktif, dan pembaruan pengaturan instansi/pos/format tiket.
   - *Output:* Konfirmasi pengelolaan personel, daftar jadwal shift mingguan, konfirmasi penghapusan, dan status pengaturan tersimpan.

---

## 2. DFD Level 1

DFD Level 1 memecah proses `0.0 Sistem SENTINEL` menjadi **6 proses utama** (`1.0` s.d. `6.0`) yang terhubung ke **5 *data store*** sesuai tabel pada basis data MySQL (`officers`, `custody_items`, `item_reports`, `mutation_logs`, `app_settings`).

```mermaid
flowchart TD
    MHS["Mahasiswa / Publik"]
    STP["Petugas (SATPAM)"]
    KMD["Komandan (KOMANDAN)"]

    P1(("1.0\nAutentikasi &\nManajemen Sesi"))
    P2(("2.0\nPortal Publik &\nPelacakan Barang"))
    P3(("3.0\nManajemen\nPenitipan Barang"))
    P4(("4.0\nLaporan, Auto-Match\n& Pengesahan BAST"))
    P5(("5.0\nLog Mutasi Shift &\nInventaris Pos"))
    P6(("6.0\nManajemen Petugas\n& Pengaturan"))

    D1[("D1: officers")]
    D2[("D2: custody_items")]
    D3[("D3: item_reports")]
    D4[("D4: mutation_logs")]
    D5[("D5: app_settings")]

    STP -->|"Login Email/NRP & Password"| P1
    KMD -->|"Login Email/NRP & Password"| P1
    P1 <-->|"Verifikasi kredensial & status AKTIF"| D1
    P1 -->|"Token JWT & profil petugas"| STP
    P1 -->|"Token JWT & profil komandan"| KMD

    MHS -->|"Kata kunci lacak & form laporan hilang"| P2
    P2 -->|"Simpan laporan HILANG baru"| D3
    D2 -->|"Status penitipan terlacak"| P2
    D3 -->|"Etalase temuan & hasil lacak"| P2
    P2 -->|"Status barang & kode LAP-XXX"| MHS

    STP -->|"Input penitipan, edit & TTD ambil"| P3
    P3 <-->|"Simpan, ubah, verifikasi ambil"| D2
    D1 -->|"Referensi officer_id pencatat"| P3
    P3 -->|"Tiket T-XXX, QR Code & ringkasan"| STP

    STP -->|"Input laporan, status, Auto-Match & BAST"| P4
    KMD -->|"Hapus laporan belum SELESAI"| P4
    P4 <-->|"Simpan, hitung skor Auto-Match, BAST"| D3
    P4 -->|"Kandidat match & nomor BAST-LAP-XXX"| STP

    STP -->|"Input log mutasi & CRUD inventaris pos"| P5
    P5 <-->|"Simpan & baca log mutasi"| D4
    D1 -->|"Referensi officer_id petugas jaga"| P5
    P5 <-->|"Baca & simpan key pos_inventory"| D5
    P5 -->|"Riwayat mutasi & daftar inventaris"| STP

    KMD -->|"CRUD petugas & simpan pengaturan"| P6
    STP -->|"Lihat daftar petugas & pengaturan"| P6
    P6 <-->|"Kelola akun, shift & status"| D1
    P6 <-->|"Baca & simpan key general"| D5
    P6 -->|"Daftar petugas & konfigurasi sistem"| KMD
```

### Keterangan Proses dan *Data Store* DFD Level 1

| Kode | Nama Proses | Deskripsi Masukan → Proses → Keluaran | *Data Store* Terkait |
| :---: | :--- | :--- | :--- |
| **1.0** | Autentikasi & Manajemen Sesi | Memvalidasi `identifier` dan `password`, mengecek batas gagal login (*rate limit*), memverifikasi status `AKTIF`, menerbitkan JWT, serta mencabut `jti` saat logout. | `D1: officers` |
| **2.0** | Portal Publik & Pelacakan Barang | Menyajikan etalase temuan terbaru, mencari data pada tabel titipan & laporan berdasarkan kata kunci, serta menyimpan laporan hilang mandiri dengan kode `LAP-XXX`. | `D2: custody_items`, `D3: item_reports` |
| **3.0** | Manajemen Penitipan Barang | Mencatat penitipan (`T-XXX`), menampilkan *QR Code*, memperbarui data/status sebelum diambil, dan memverifikasi pengambilan dengan tanda tangan digital (`SUDAH_DIAMBIL`). | `D1: officers`, `D2: custody_items` |
| **4.0** | Laporan, *Auto-Match* & Pengesahan BAST | Mencatat laporan baru, mengunci isi detail laporan, menghitung skor kecocokan antara `HILANG` dan `TEMUAN`, mengesahkan BAST (`BAST-LAP-XXX`), dan menghapus laporan aktif (khusus `KOMANDAN`). | `D3: item_reports` |
| **5.0** | Log Mutasi Shift & Inventaris Pos | Mencatat aktivitas serah terima shift terhubung ke petugas login serta mengelola daftar perlengkapan pos (`pos_inventory`). | `D1: officers`, `D4: mutation_logs`, `D5: app_settings` |
| **6.0** | Manajemen Petugas & Pengaturan | Mengelola akun & jadwal shift petugas (`KOMANDAN` only untuk ubah/tambah/hapus) serta menyimpan konfigurasi instansi dan aturan pos (`general`). | `D1: officers`, `D5: app_settings` |
