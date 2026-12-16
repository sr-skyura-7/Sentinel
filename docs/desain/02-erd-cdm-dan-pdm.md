# Dokumen Desain Terpisah — Entity Relationship Diagram (CDM & PDM) dan Kamus Data
**Sistem:** SENTINEL (Mengacu pada `packages/database/prisma/schema.prisma` dan `packages/database/schema.sql`)

---

## 1. Conceptual Data Model (CDM)

CDM memodelkan entitas bisnis konseptual beserta atribut utamanya dan kardinalitas relasi antar-entitas tanpa terikat tipe data spesifik mesin basis data.

```mermaid
erDiagram
    OFFICER ||--o{ CUSTODY_ITEM : "mencatat (0..N)"
    OFFICER ||--o{ MUTATION_LOG : "menulis (0..N)"

    OFFICER {
        identifier kode_petugas
        text nama_lengkap
        text email
        text kata_sandi
        text telepon
        enum peran
        text regu_shift
        text nama_pos
        enum status_petugas
    }

    CUSTODY_ITEM {
        identifier kode_tiket
        text nama_penitip
        text nomor_identitas
        text telepon
        text kategori
        text nama_barang
        text lokasi_rak
        text catatan_kondisi
        text label_foto
        enum status_penitipan
        text tanda_tangan
        datetime waktu_ambil
    }

    ITEM_REPORT {
        identifier kode_laporan
        enum jenis_laporan
        text nama_pelapor
        text telepon
        text kategori
        text nama_barang
        text lokasi_kejadian
        text deskripsi
        text label_foto
        enum status_laporan
        text nama_penerima
        text no_identitas_penerima
        text tanda_tangan
        datetime waktu_serah_terima
    }

    MUTATION_LOG {
        text nama_shift
        text label_badge
        text judul_aktivitas
        text catatan
        datetime waktu_catat
    }

    APP_SETTING {
        identifier kunci_pengaturan
        json nilai_konfigurasi
        datetime waktu_ubah
    }
```

### Aturan Bisnis & Kardinalitas Relasi (CDM)
1. **Officer → CustodyItem (`1` ke `0..N`, opsional):** Satu petugas (`Officer`) dapat mencatat nol atau banyak barang titipan (`CustodyItem`). Jika data petugas dihapus, riwayat barang titipan tetap dipertahankan (*reference becomes null*).
2. **Officer → MutationLog (`1` ke `0..N`, opsional — relasi *menulis*):** Satu petugas dapat menulis nol atau banyak catatan buku mutasi (`MutationLog`). Penghapusan akun petugas tidak menghilangkan jejak log mutasi historis.
3. **ItemReport (Entitas Mandiri):** Menyimpan laporan `HILANG` maupun `TEMUAN` baik dari portal publik (tanpa akun petugas) maupun dari dashboard petugas, sehingga bersifat mandiri.
4. **AppSetting (Entitas Konfigurasi *Key-Value*):** Menyimpan konfigurasi sistem (`general`) dan daftar inventaris pos (`pos_inventory`) dalam format JSON terstruktur.

---

## 2. Physical Data Model (PDM)

PDM menerjemahkan CDM ke dalam struktur tabel fisik **MySQL 8.0 (`InnoDB`, `utf8mb4_unicode_ci`)** lengkap dengan nama tabel/kolom `snake_case`, tipe data SQL, *Primary Key* (`PK`), *Foreign Key* (`FK`), *Unique Key* (`UK`), nilai bawaan, dan aturan integritas referensial (`ON DELETE SET NULL`).

```mermaid
erDiagram
    officers ||--o{ custody_items : "fk_custody_officer"
    officers ||--o{ mutation_logs : "fk_mutation_officer"

    officers {
        INT id PK "AUTO_INCREMENT"
        VARCHAR_30 employee_code UK "NOT NULL"
        VARCHAR_120 full_name "NOT NULL"
        VARCHAR_150 email UK "NOT NULL"
        TEXT password_hash "NOT NULL"
        VARCHAR_30 phone "NULL"
        ENUM role "KOMANDAN | SATPAM"
        VARCHAR_60 squad_name "DEFAULT Shift Pagi"
        VARCHAR_100 post_name "DEFAULT Pos Gerbang Utama"
        ENUM status "AKTIF | CUTI"
        DATETIME_3 created_at "CURRENT_TIMESTAMP(3)"
    }

    custody_items {
        INT id PK "AUTO_INCREMENT"
        VARCHAR_20 ticket_code UK "NOT NULL"
        VARCHAR_120 owner_name "NOT NULL"
        VARCHAR_50 identity_number "NOT NULL"
        VARCHAR_30 phone "NOT NULL"
        VARCHAR_80 category "NOT NULL"
        VARCHAR_160 item_name "NOT NULL"
        VARCHAR_60 rack_code "DEFAULT Rak Pos T-024"
        TEXT condition_note "NULL"
        VARCHAR_100 photo_label "DEFAULT Foto_Barang.jpg"
        ENUM status "DITITIPKAN | SIAP_DIAMBIL | SUDAH_DIAMBIL"
        INT officer_id FK "NULL ON DELETE SET NULL"
        TEXT signature_url "NULL"
        DATETIME_3 picked_up_at "NULL"
        DATETIME_3 created_at "CURRENT_TIMESTAMP(3)"
        DATETIME_3 updated_at "ON UPDATE CURRENT_TIMESTAMP(3)"
    }

    item_reports {
        INT id PK "AUTO_INCREMENT"
        VARCHAR_20 report_code UK "NOT NULL"
        ENUM type "HILANG | TEMUAN"
        VARCHAR_120 reporter_name "NOT NULL"
        VARCHAR_30 phone "NULL"
        VARCHAR_80 category "NOT NULL"
        VARCHAR_160 item_name "NOT NULL"
        VARCHAR_160 location_note "NOT NULL"
        TEXT description "NULL"
        VARCHAR_100 photo_label "DEFAULT Foto_Temuan.jpg"
        ENUM status "MENUNGGU | DITEMUKAN | DIPROSES | SELESAI"
        VARCHAR_120 recipient_name "NULL"
        VARCHAR_50 recipient_id_no "NULL"
        TEXT signature_url "NULL"
        DATETIME_3 handed_over_at "NULL"
        DATETIME_3 created_at "CURRENT_TIMESTAMP(3)"
        DATETIME_3 updated_at "ON UPDATE CURRENT_TIMESTAMP(3)"
    }

    mutation_logs {
        INT id PK "AUTO_INCREMENT"
        VARCHAR_50 shift_name "NOT NULL"
        VARCHAR_40 badge_label "DEFAULT Tercatat"
        VARCHAR_160 activity_title "NOT NULL"
        TEXT notes "NULL"
        INT officer_id FK "NULL ON DELETE SET NULL"
        DATETIME_3 logged_at "CURRENT_TIMESTAMP(3)"
    }

    app_settings {
        VARCHAR_80 setting_key PK "NOT NULL"
        JSON value_json "NOT NULL"
        DATETIME_3 updated_at "ON UPDATE CURRENT_TIMESTAMP(3)"
    }
```

---

## 3. Kamus Data (*Data Dictionary*)

### Tabel 1: `officers` (Model Prisma: `Officer`)
| Kolom | Tipe Data SQL | Key / Constraint | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | - | ID internal petugas. |
| `employee_code` | `VARCHAR(30)` | `NOT NULL, UNIQUE` | - | Nomor Registrasi Petugas (mis. `NRP 0108`). |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | - | Nama lengkap petugas. |
| `email` | `VARCHAR(150)` | `NOT NULL, UNIQUE` | - | Email institusi untuk login. |
| `password_hash` | `TEXT` | `NOT NULL` | - | Hash kata sandi `bcryptjs`. |
| `phone` | `VARCHAR(30)` | `NULL` | `NULL` | Nomor telepon petugas. |
| `role` | `ENUM('KOMANDAN','SATPAM')` | - | `'SATPAM'` | Peran otorisasi sistem. |
| `squad_name` | `VARCHAR(60)` | - | `'Shift Pagi (07:00–15:00)'` | Jadwal shift/regu petugas. |
| `post_name` | `VARCHAR(100)` | - | `'Pos Gerbang Utama'` | Lokasi pos penugasan. |
| `status` | `ENUM('AKTIF','CUTI')` | - | `'AKTIF'` | Status keaktifan akun login. |
| `created_at` | `DATETIME(3)` | - | `CURRENT_TIMESTAMP(3)` | Waktu pembuatan akun. |

### Tabel 2: `custody_items` (Model Prisma: `CustodyItem`)
| Kolom | Tipe Data SQL | Key / Constraint | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | - | ID internal transaksi penitipan. |
| `ticket_code` | `VARCHAR(20)` | `NOT NULL, UNIQUE` | - | Kode tiket otomatis (`T-025`, dst.). |
| `owner_name` | `VARCHAR(120)` | `NOT NULL` | - | Nama pemilik/penitip barang. |
| `identity_number` | `VARCHAR(50)` | `NOT NULL` | - | NIM / KTP / status tamu penitip. |
| `phone` | `VARCHAR(30)` | `NOT NULL` | - | Nomor kontak penitip. |
| `category` | `VARCHAR(80)` | `NOT NULL` | - | Kategori barang titipan. |
| `item_name` | `VARCHAR(160)` | `NOT NULL` | - | Nama atau deskripsi singkat barang. |
| `rack_code` | `VARCHAR(60)` | - | `'Rak Pos T-024'` | Kode rak/lokasi penyimpanan pos. |
| `condition_note` | `TEXT` | `NULL` | `NULL` | Catatan kondisi barang saat dititipkan. |
| `photo_label` | `VARCHAR(100)` | - | `'Foto_Barang.jpg'` | Nama berkas foto di `uploads/`. |
| `status` | `ENUM('DITITIPKAN','SIAP_DIAMBIL','SUDAH_DIAMBIL')` | - | `'DITITIPKAN'` | Status siklus penitipan. |
| `officer_id` | `INT` | `FK -> officers(id) ON DELETE SET NULL` | `NULL` | ID petugas pencatat. |
| `signature_url` | `TEXT` | `NULL` | `NULL` | Data URL tanda tangan digital pengambil. |
| `picked_up_at` | `DATETIME(3)` | `NULL` | `NULL` | Waktu verifikasi pengambilan. |
| `created_at` | `DATETIME(3)` | - | `CURRENT_TIMESTAMP(3)` | Waktu data dibuat. |
| `updated_at` | `DATETIME(3)` | - | `ON UPDATE CURRENT_TIMESTAMP(3)` | Waktu pembaruan terakhir. |

### Tabel 3: `item_reports` (Model Prisma: `ItemReport`)
| Kolom | Tipe Data SQL | Key / Constraint | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | - | ID internal laporan. |
| `report_code` | `VARCHAR(20)` | `NOT NULL, UNIQUE` | - | Kode laporan otomatis (`LAP-020`, dst.). |
| `type` | `ENUM('HILANG','TEMUAN')` | `NOT NULL` | - | Jenis laporan. |
| `reporter_name` | `VARCHAR(120)` | `NOT NULL` | - | Nama pelapor/penemu. |
| `phone` | `VARCHAR(30)` | `NULL` | `NULL` | Nomor kontak pelapor. |
| `category` | `VARCHAR(80)` | `NOT NULL` | - | Kategori barang. |
| `item_name` | `VARCHAR(160)` | `NOT NULL` | - | Nama barang. |
| `location_note` | `VARCHAR(160)` | `NOT NULL` | - | Lokasi hilang atau ditemukan. |
| `description` | `TEXT` | `NULL` | `NULL` | Ciri khusus barang. |
| `photo_label` | `VARCHAR(100)` | - | `'Foto_Temuan.jpg'` | Nama berkas foto barang. |
| `status` | `ENUM('MENUNGGU','DITEMUKAN','DIPROSES','SELESAI')` | - | `'MENUNGGU'` | Status penanganan laporan. |
| `recipient_name` | `VARCHAR(120)` | `NULL` | `NULL` | Nama penerima pada BAST. |
| `recipient_id_no` | `VARCHAR(50)` | `NULL` | `NULL` | Identitas (NIM/KTP) penerima pada BAST. |
| `signature_url` | `TEXT` | `NULL` | `NULL` | Data URL tanda tangan digital penerima BAST. |
| `handed_over_at` | `DATETIME(3)` | `NULL` | `NULL` | Waktu pengesahan BAST. |
| `created_at` | `DATETIME(3)` | - | `CURRENT_TIMESTAMP(3)` | Waktu laporan dibuat. |
| `updated_at` | `DATETIME(3)` | - | `ON UPDATE CURRENT_TIMESTAMP(3)` | Waktu pembaruan terakhir. |

### Tabel 4: `mutation_logs` (Model Prisma: `MutationLog`)
| Kolom | Tipe Data SQL | Key / Constraint | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PK, AUTO_INCREMENT` | - | ID internal log mutasi. |
| `shift_name` | `VARCHAR(50)` | `NOT NULL` | - | Nama shift jaga. |
| `badge_label` | `VARCHAR(40)` | - | `'Tercatat'` | Label kategori/status log. |
| `activity_title` | `VARCHAR(160)` | `NOT NULL` | - | Judul kegiatan/kejadian mutasi. |
| `notes` | `TEXT` | `NULL` | `NULL` | Catatan detail mutasi. |
| `officer_id` | `INT` | `FK -> officers(id) ON DELETE SET NULL` | `NULL` | ID petugas pencatat. |
| `logged_at` | `DATETIME(3)` | - | `CURRENT_TIMESTAMP(3)` | Waktu pencatatan mutasi. |

### Tabel 5: `app_settings` (Model Prisma: `AppSetting`)
| Kolom | Tipe Data SQL | Key / Constraint | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `setting_key` | `VARCHAR(80)` | `PK, NOT NULL` | - | Kunci konfigurasi (`general`, `pos_inventory`). |
| `value_json` | `JSON` | `NOT NULL` | - | Objek/array JSON isi konfigurasi. |
| `updated_at` | `DATETIME(3)` | - | `ON UPDATE CURRENT_TIMESTAMP(3)` | Waktu pembaruan terakhir. |
