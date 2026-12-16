# Dokumen Desain Terpisah — Diagram UML Lengkap
**Sistem:** SENTINEL (Sistem Keamanan & Layanan Satpam UIN SAIZU Purwokerto)

---

## 1. Use Case Diagram

Diagram berikut memodelkan interaksi antara tiga aktor (**Mahasiswa / Publik**, **SATPAM**, dan **KOMANDAN**) dengan fungsi-fungsi utama pada sistem **SENTINEL**. Aktor `KOMANDAN` mewarisi seluruh kemampuan operasional `SATPAM` (*generalization*) ditambah hak administratif eksklusif.

```mermaid
flowchart LR
    MHS(["Mahasiswa / Publik"])
    STP(["Petugas (SATPAM)"])
    KMD(["Komandan (KOMANDAN)"])

    subgraph SENTINEL["Sistem Informasi SENTINEL"]
        UC1(["UC-01: Lihat Layanan & Etalase Temuan"])
        UC2(["UC-02: Lacak Status Barang"])
        UC3(["UC-03: Ajukan Laporan Hilang Mandiri"])
        UC4(["UC-04: Login & Logout JWT"])
        UC5(["UC-05: Pantau Dashboard Operasional"])
        UC6(["UC-06: Kelola Penitipan, QR & TTD Ambil"])
        UC7(["UC-07: Kelola Laporan & Status"])
        UC8(["UC-08: Jalankan Auto-Match Barang"])
        UC9(["UC-09: Sahkan BAST dengan TTD Digital"])
        UC10(["UC-10: Catat Log Mutasi & Inventaris Pos"])
        UC11(["UC-11: Lihat Daftar & Jadwal Petugas"])
        UC12(["UC-12: CRUD Data Petugas"])
        UC13(["UC-13: Hapus Laporan Aktif"])
        UC14(["UC-14: Ubah Pengaturan Sistem"])
    end

    MHS --> UC1
    MHS --> UC2
    MHS --> UC3

    KMD -.->|"inherits"| STP

    STP --> UC4
    STP --> UC5
    STP --> UC6
    STP --> UC7
    STP --> UC8
    STP --> UC9
    STP --> UC10
    STP --> UC11

    KMD --> UC12
    KMD --> UC13
    KMD --> UC14
```

### Tabel Spesifikasi Singkat Use Case
| ID | Nama Use Case | Aktor | Ringkasan Alur Utama |
| :-: | :--- | :--- | :--- |
| `UC-01`..`UC-03` | Layanan Portal Publik | Mahasiswa/Publik | Melihat temuan terbaru, melacak kode tiket/laporan, dan mengirim laporan hilang mandiri (`LAP-XXX`). |
| `UC-04` | Login & Logout JWT | `SATPAM`, `KOMANDAN` | Autentikasi Email/NRP + password, verifikasi `AKTIF`, terbit JWT 8 jam, dan cabut JTI saat logout. |
| `UC-05` | Pantau Dashboard | `SATPAM`, `KOMANDAN` | Melihat metrik petugas aktif, penitipan aktif/siap diambil, laporan terbuka, dan aktivitas terbaru. |
| `UC-06` | Manajemen Penitipan | `SATPAM`, `KOMANDAN` | Catat barang (`T-XXX`), tampilkan QR Code, edit sebelum diambil, verifikasi pengambilan dengan TTD digital. |
| `UC-07`..`UC-09` | Laporan, Auto-Match & BAST | `SATPAM`, `KOMANDAN` | Catat laporan, ubah status (detail terkunci), jalankan *Auto-Match* (maks. 4 kandidat), sahkan BAST (`BAST-LAP-XXX`). |
| `UC-10` | Mutasi & Inventaris Pos | `SATPAM`, `KOMANDAN` | Catat buku mutasi shift dan kelola inventaris perlengkapan pos (`pos_inventory`). |
| `UC-11`..`UC-14` | Administrasi Pos | `KOMANDAN` (eksklusif `UC-12`–`14`) | Tambah/ubah/hapus petugas, hapus laporan belum `SELESAI`, dan simpan pengaturan aplikasi (`general`). |

---

## 2. Activity Diagram

### 2.1 Activity Diagram — Penitipan dan Verifikasi Pengambilan Barang
```mermaid
flowchart TD
    Start(["Mulai"]) --> Input["Petugas input data penitip, barang, rak & foto opsional"]
    Input --> Valid{"Data wajib\nlengkap?"}
    Valid -- "Tidak" --> Err1["Tampilkan pesan error 400"] --> Input
    Valid -- "Ya" --> Gen["Sistem buat kode tiket T-XXX & status DITITIPKAN"]
    Gen --> QR["Tampilkan detail tiket & QR Code"]
    QR --> Ready["Ubah status ke SIAP_DIAMBIL (opsional)"]
    Ready --> Pickup["Pemilik datang mengambil barang"]
    Pickup --> Sign["Pemilik tanda tangan pada SignaturePad"]
    Sign --> CheckSign{"TTD terisi &\nbelum diambil?"}
    CheckSign -- "Tidak" --> Err2["Tolak verifikasi (400/409)"] --> Sign
    CheckSign -- "Ya" --> Done["Update status SUDAH_DIAMBIL, simpan TTD & pickedUpAt"]
    Done --> End(["Selesai"])
```

### 2.2 Activity Diagram — Pelaporan Barang, *Auto-Match*, dan Pengesahan BAST
```mermaid
flowchart TD
    Start(["Mulai"]) --> Source{"Sumber laporan?"}
    Source -- "Mahasiswa (Portal)" --> PubForm["Isi form hilang mandiri + foto opsional"]
    Source -- "Petugas (Dashboard)" --> StaffForm["Pilih HILANG/TEMUAN, isi data + foto"]
    PubForm --> Save["Simpan laporan kode LAP-XXX"]
    StaffForm --> Save
    Save --> Lock["Detail laporan dikunci dari pengubahan isi"]
    Lock --> Match["Petugas jalankan Auto-Match"]
    Match --> Calc["Sistem hitung skor kemiripan kategori, lokasi & teks (45-98%)"]
    Calc --> Show["Tampilkan maks. 4 kandidat lawan jenis teratas"]
    Show --> Found{"Kecocokan terkonfirmasi\n& pemilik hadir?"}
    Found -- "Belum" --> Status["Perbarui status DIPROSES / DITEMUKAN"] --> Match
    Found -- "Ya" --> BastForm["Isi nama penerima, no. identitas & TTD pada SignaturePad"]
    BastForm --> Issue["Ubah status SELESAI, catat handedOverAt & terbitkan BAST-LAP-XXX"]
    Issue --> End(["Selesai"])
```

---

## 3. Sequence Diagram

### 3.1 Sequence Diagram — Login Petugas dengan Proteksi *Brute-Force*
```mermaid
sequenceDiagram
    actor Petugas
    participant Web as Next.js (/login)
    participant API as Express (/api/auth/login)
    participant DB as MySQL (officers)

    Petugas->>Web: Masukkan Email/NRP & kata sandi
    Web->>API: POST /api/auth/login {identifier, password}
    API->>API: Validasi skema Zod & cek lockout IP/akun
    alt Terkena Lockout (429)
        API-->>Web: 429 Too Many Requests + Retry-After
        Web-->>Petugas: Tampilkan pesan tunggu lockout
    else Tidak Lockout
        API->>DB: findFirst(email = identifier OR employeeCode = identifier)
        DB-->>API: Data officer / null
        API->>API: bcrypt.compare(password, hash / dummyHash)
        alt Kredensial Salah
            API->>API: Catat kegagalan akun (5x) & IP (20x)
            API-->>Web: 401 Unauthorized
            Web-->>Petugas: Tampilkan error login
        else Status CUTI
            API-->>Web: 403 Forbidden
            Web-->>Petugas: Tampilkan akun nonaktif/cuti
        else Valid & AKTIF
            API->>API: Reset hitungan gagal & signToken JWT (8 jam, jti)
            API-->>Web: 200 OK {token, user}
            Web->>Web: Simpan token ke localStorage & arahkan ke /dashboard
            Web-->>Petugas: Tampilkan Dashboard SENTINEL
        end
    end
```

### 3.2 Sequence Diagram — *Auto-Match* dan Pengesahan BAST Laporan
```mermaid
sequenceDiagram
    actor Petugas
    participant Web as Next.js (/laporan)
    participant API as Express (/api/laporan)
    participant DB as MySQL (item_reports)

    Petugas->>Web: Klik "Auto-Match" pada laporan tertentu
    Web->>API: GET /api/laporan/:id/auto-match (Bearer JWT)
    API->>API: Verifikasi requireAuth
    API->>DB: Ambil laporan sumber & kandidat lawan jenis (!SELESAI)
    DB-->>API: Daftar kandidat
    API->>API: Hitung skor & alasan (Kategori +25, Lokasi +15, Teks), ambil top 4
    API-->>Web: 200 OK {source, matches}
    Web-->>Petugas: Tampilkan kandidat beserta persentase kecocokan

    Petugas->>Web: Buka modal BAST, isi penerima & TTD pada SignaturePad
    Web->>API: POST /api/laporan/:id/bast {recipientName, recipientIdNo, signatureUrl}
    API->>DB: Cek status laporan belum SELESAI
    API->>DB: Update status='SELESAI', recipient, signatureUrl, handedOverAt
    DB-->>API: Data laporan terbarui
    API-->>Web: 200 OK {bastNumber: "BAST-LAP-XXX", report}
    Web-->>Petugas: Tampilkan nomor BAST & notifikasi sukses
```

---

## 4. Class Diagram (Domain & Layanan Backend)

```mermaid
classDiagram
    class Officer {
        +Int id
        +String employeeCode
        +String fullName
        +String email
        +String passwordHash
        +OfficerRole role
        +String squadName
        +String postName
        +OfficerStatus status
        +DateTime createdAt
    }

    class CustodyItem {
        +Int id
        +String ticketCode
        +String ownerName
        +String identityNumber
        +String phone
        +String category
        +String itemName
        +String rackCode
        +String conditionNote
        +String photoLabel
        +CustodyStatus status
        +Int officerId
        +String signatureUrl
        +DateTime pickedUpAt
    }

    class ItemReport {
        +Int id
        +String reportCode
        +ReportType type
        +String reporterName
        +String phone
        +String category
        +String itemName
        +String locationNote
        +String description
        +String photoLabel
        +ReportStatus status
        +String recipientName
        +String recipientIdNo
        +String signatureUrl
        +DateTime handedOverAt
    }

    class MutationLog {
        +Int id
        +String shiftName
        +String badgeLabel
        +String activityTitle
        +String notes
        +Int officerId
        +DateTime loggedAt
    }

    class AppSetting {
        +String settingKey
        +Json valueJson
        +DateTime updatedAt
    }

    class AuthMiddleware {
        +signToken(user) String
        +revokeToken(jti, exp) void
        +requireAuth(req, res, next) void
        +requireRole(roles) Middleware
    }

    class LaporanService {
        +tokenize(text) String[]
        +matchScore(a, b) Number
        +buildMatchDetails(source, candidate) MatchResult
    }

    Officer "1" --> "0..*" CustodyItem : mencatat
    Officer "1" --> "0..*" MutationLog : menulis
    AuthMiddleware ..> Officer : memverifikasi
    LaporanService ..> ItemReport : mencocokkan
```

---

## 5. State Machine Diagram (Siklus Status Transaksi)

### 5.1 State Diagram — Status Penitipan Barang (`CustodyStatus`)
```mermaid
stateDiagram-v2
    [*] --> DITITIPKAN : Catat penitipan baru (POST /api/penitipan)
    DITITIPKAN --> SIAP_DIAMBIL : Petugas ubah status (PATCH)
    DITITIPKAN --> SUDAH_DIAMBIL : Verifikasi TTD ambil (verify-pickup)
    SIAP_DIAMBIL --> SUDAH_DIAMBIL : Verifikasi TTD ambil (verify-pickup)
    SUDAH_DIAMBIL --> [*] : Arsip terkunci (tidak dapat diubah/dihapus)
```

### 5.2 State Diagram — Status Laporan Barang (`ReportStatus`)
```mermaid
stateDiagram-v2
    [*] --> MENUNGGU : Laporan HILANG baru (Publik / Petugas)
    [*] --> DITEMUKAN : Laporan TEMUAN baru (Petugas)
    MENUNGGU --> DIPROSES : Ditindaklanjuti / Auto-Match
    MENUNGGU --> DITEMUKAN : Barang ditemukan
    DITEMUKAN --> DIPROSES : Proses verifikasi kepemilikan
    DIPROSES --> SELESAI : Pengesahan BAST + TTD Digital
    DITEMUKAN --> SELESAI : Pengesahan BAST + TTD Digital
    MENUNGGU --> SELESAI : Pengesahan BAST + TTD Digital
    SELESAI --> [*] : Arsip BAST terkunci (409 Conflict jika diubah/dihapus)
```
