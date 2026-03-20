# Product Requirements Document (PRD)
## Web Pendaftaran Arisan Anti-Kabur

| Field             | Detail                                      |
|-------------------|---------------------------------------------|
| **Versi**         | 1.0                                         |
| **Tanggal**       | 19 Maret 2026                               |
| **Status**        | Draft — Siap untuk Development              |
| **Tech Stack**    | Next.js · Supabase (Free Tier) · Vercel     |
| **Budget Maks**   | Rp 150.000 (domain saja)                    |

---

## 1. Executive Summary & Objectives

### 1.1 Latar Belakang

Arisan komunitas kerap menghadapi masalah klasik: **member kabur setelah menang undian**. Kerugian ditanggung oleh seluruh anggota yang tersisa. Solusi e-KYC atau tanda tangan digital membutuhkan biaya langganan API yang tidak feasible untuk komunitas kecil.

### 1.2 Solusi

Membangun web pendaftaran arisan yang menciptakan **friksi psikologis berlapis** saat registrasi, sehingga:
1. Hanya orang yang serius yang mau menyelesaikan proses pendaftaran.
2. Admin memiliki **bukti identitas & komitmen** yang cukup untuk mengejar member jika kabur.
3. Proses verifikasi dilakukan **manual oleh admin** — zero cost untuk API pihak ketiga.

### 1.3 Objectives

| #  | Objective                                                                 | Metric Keberhasilan                        |
|----|---------------------------------------------------------------------------|-------------------------------------------|
| O1 | Menyaring calon member yang tidak serius sejak awal                      | ≥ 30% drop-off rate di form multi-step    |
| O2 | Menyediakan data identitas lengkap untuk accountability                  | 100% pendaftar punya selfie + KTP + kontak darurat |
| O3 | Memfasilitasi verifikasi manual admin secara efisien                     | Admin dapat memproses 1 pendaftar < 3 menit |
| O4 | Menghemat biaya — seluruh infrastruktur gratis kecuali domain            | Total cost ≤ Rp 150.000                   |

---

## 2. User Roles

| Role              | Deskripsi                                                                                       |
|-------------------|-------------------------------------------------------------------------------------------------|
| **Calon Member**  | Pengguna publik yang ingin mendaftar arisan. Mengisi form, upload foto verifikasi, dan mengirim video komitmen via WhatsApp. |
| **Admin**         | Pengelola arisan. Login ke dashboard, mereview pendaftaran, mengubah status verifikasi, dan mencatat log masalah. Jumlah admin: 1–3 orang. |

> [!NOTE]
> Tidak ada role "Super Admin" terpisah. Semua admin memiliki hak akses yang sama pada v1.0. Pembagian role bisa ditambahkan di versi mendatang.

---

## 3. User Flow

### 3.1 Flow Calon Member

```mermaid
flowchart TD
    A[Buka Landing Page] --> B[Klik 'Daftar Arisan']
    B --> C["Step 1: Data Diri\n(Nama, NIK, Alamat, No. HP, Pekerjaan)"]
    C --> D["Step 2: Kontak Darurat\n(Nama, Hubungan, No. HP, Alamat)"]
    D --> E["Step 3: Link Sosial Media\n(Min. 2 akun aktif)"]
    E --> F["Step 4: Upload Foto Verifikasi\n(Selfie + KTP + Kertas Komitmen)"]
    F --> G["Step 5: Video Komitmen\n(Generate Teks → Redirect WhatsApp Admin)"]
    G --> H["Halaman Konfirmasi\n(Status: Menunggu Verifikasi)"]
    H --> I{Admin Review}
    I -->|Approved| J[Notifikasi: Diterima ✅]
    I -->|Rejected| K[Notifikasi: Ditolak ❌ + Alasan]
```

**Detail per Step:**

1. **Step 1 — Data Diri:** Nama lengkap (sesuai KTP), NIK (16 digit), alamat lengkap, nomor HP aktif (WhatsApp), pekerjaan/usaha.
2. **Step 2 — Kontak Darurat:** Minimal 1 kontak keluarga **satu rumah**. Data: nama, hubungan, nomor HP, alamat (auto-fill dari Step 1 jika sama).
3. **Step 3 — Sosial Media:** Minimal 2 link aktif dari pilihan: Facebook, Instagram, TikTok, Twitter/X. Sistem validasi format URL.
4. **Step 4 — Foto Verifikasi:** Upload 1 foto selfie yang menunjukkan wajah + KTP + kertas bertuliskan: `ARISAN AMAN [DD/MM/YYYY] - [NAMA LENGKAP]`. Max file size: **2 MB**. Format: JPG/PNG.
5. **Step 5 — Video Komitmen:** Sistem generate teks janji. User membaca dan merekam video selfie, lalu mengirimnya ke WhatsApp admin melalui tombol redirect (deep link `wa.me`). **Video TIDAK di-upload ke server.**

---

### 3.2 Flow Admin

```mermaid
flowchart TD
    A[Login Dashboard] --> B[Lihat Daftar Pendaftar]
    B --> C{Pilih Pendaftar}
    C --> D[Review Data Diri + Foto Verifikasi]
    D --> E{Cross-check Manual}
    E -->|Data Valid| F["Set Status: Verified ✅"]
    E -->|Data Tidak Valid| G["Set Status: Rejected ❌\n+ Tulis Alasan"]
    E -->|Perlu Tindak Lanjut| H["Tambah Catatan/Log Masalah"]
    F --> I[Member Masuk Pool Arisan]
    G --> J[Notifikasi ke Calon Member]
```

**Detail Aktivitas Admin:**

1. **Login** menggunakan email + password (Supabase Auth).
2. **Review** data pendaftar satu per satu: cek foto selfie+KTP, pastikan kertas komitmen valid, verifikasi video sudah diterima via WA.
3. **Update Status**: `Pending` → `Verified` / `Rejected`.
4. **Log Masalah**: Jika member bermasalah di kemudian hari, admin menambah catatan di profil member tersebut sebagai *track record*.

---

## 4. Functional Requirements

### 4.1 Landing Page

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-01 | Menampilkan informasi ringkas tentang arisan dan proses pendaftaran      | **P0**    |
| FR-02 | Tombol CTA "Daftar Sekarang" yang menonjol                              | **P0**    |
| FR-03 | Menampilkan FAQ tentang proses dan keamanan data                         | P1        |

---

### 4.2 Form Pendaftaran Multi-Step

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-04 | Form multi-step (5 langkah) dengan progress indicator                    | **P0**    |
| FR-05 | Validasi real-time per field (NIK 16 digit, format URL, dsb.)            | **P0**    |
| FR-06 | Auto-save draft ke `localStorage` agar data tidak hilang jika browser ditutup | P1    |
| FR-07 | Checkbox persetujuan syarat & ketentuan di akhir form                    | **P0**    |
| FR-08 | Prevent duplicate registration berdasarkan NIK                           | **P0**    |

---

### 4.3 Upload Foto Verifikasi

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-09 | Upload foto selfie+KTP+kertas (1 foto gabungan)                         | **P0**    |
| FR-10 | Client-side image compression (max 2 MB sebelum upload)                 | **P0**    |
| FR-11 | Preview foto sebelum submit                                             | **P0**    |
| FR-12 | Upload ke Supabase Storage (bucket private, hanya admin yang bisa lihat) | **P0**   |

---

### 4.4 Pengalihan Video Komitmen

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-13 | Generate teks janji komitmen otomatis berisi: nama, tanggal, jumlah arisan, konsekuensi | **P0** |
| FR-14 | Tombol "Kirim Video via WhatsApp" — deep link `wa.me/{ADMIN_NUMBER}?text={PREFILLED_TEXT}` | **P0** |
| FR-15 | Instruksi jelas di UI: "Rekam video selfie Anda membacakan teks di atas, lalu kirim ke Admin" | **P0** |

**Contoh Teks Janji Komitmen:**

> *"Saya, [NAMA LENGKAP], dengan NIK [NIK], pada tanggal [DD/MM/YYYY], menyatakan dengan sadar dan tanpa paksaan bahwa saya bersedia mengikuti arisan [NAMA ARISAN] dengan ketentuan yang berlaku. Saya berkomitmen untuk membayar iuran tepat waktu dan tidak akan meninggalkan arisan sebelum periode berakhir. Jika saya melanggar, saya bersedia data saya disebarluaskan sebagai peringatan kepada komunitas."*

---

### 4.5 Admin Dashboard

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-16 | Halaman login admin (Supabase Auth — email/password)                     | **P0**    |
| FR-17 | Tabel daftar pendaftar dengan kolom: Nama, Tanggal Daftar, Status       | **P0**    |
| FR-18 | Filter & search berdasarkan nama, status, dan tanggal                    | P1        |
| FR-19 | Detail view per pendaftar: semua data + foto verifikasi                  | **P0**    |
| FR-20 | Tombol aksi: Approve / Reject + input alasan (wajib untuk reject)        | **P0**    |
| FR-21 | Log history per member: admin bisa tambah catatan (timestamp + isi log)   | **P0**    |
| FR-22 | Statistik ringkas: total pendaftar, pending, verified, rejected          | P1        |

---

### 4.6 Notifikasi

| ID    | Requirement                                                              | Prioritas |
|-------|--------------------------------------------------------------------------|-----------|
| FR-23 | Halaman status pendaftaran (link unik per pendaftar, bisa di-bookmark)   | **P0**    |
| FR-24 | Opsional: Notifikasi WhatsApp ke calon member saat status berubah (via deep link admin) | P2 |

---

## 5. Non-Functional Requirements

### 5.1 Keamanan Data

| ID     | Requirement                                                             |
|--------|-------------------------------------------------------------------------|
| NFR-01 | Foto verifikasi disimpan di **Supabase Storage bucket private** — hanya bisa diakses oleh admin yang terautentikasi via RLS (Row Level Security). |
| NFR-02 | Data NIK **tidak ditampilkan penuh** di dashboard (masking: `3201****0001`). |
| NFR-03 | Supabase RLS aktif di semua tabel — user hanya bisa `INSERT` data sendiri, tidak bisa `SELECT/UPDATE/DELETE`. |
| NFR-04 | Admin route dilindungi middleware Next.js — redirect ke login jika tidak authenticated. |
| NFR-05 | Input sanitization di semua form field untuk mencegah XSS/injection. |

### 5.2 Performa

| ID     | Requirement                                                             |
|--------|-------------------------------------------------------------------------|
| NFR-06 | Halaman landing load < 3 detik (Lighthouse score ≥ 80).                |
| NFR-07 | Image compression client-side sebelum upload agar tidak memenuhi kuota Supabase Storage (Free Tier: **1 GB**). |
| NFR-08 | Lazy loading untuk foto di dashboard admin.                             |

### 5.3 Batasan Budget & Resource

| Resource         | Limit (Free Tier)           | Strategi                                         |
|------------------|-----------------------------|--------------------------------------------------|
| Supabase DB      | 500 MB                      | Hanya simpan teks + metadata                     |
| Supabase Storage | 1 GB                        | Compress foto < 500 KB/file, video via WA        |
| Supabase Auth    | 50.000 MAU                  | Lebih dari cukup                                 |
| Vercel Hosting   | 100 GB bandwidth/bulan      | Lebih dari cukup untuk skala komunitas            |
| Domain           | Rp 150.000/tahun            | Beli domain `.my.id` atau `.site` (murah)        |

### 5.4 Kompatibilitas

| ID     | Requirement                                                             |
|--------|-------------------------------------------------------------------------|
| NFR-09 | Responsive design — **mobile-first** (mayoritas user akses dari HP).    |
| NFR-10 | Kompatibel dengan browser: Chrome, Safari, Firefox (versi 2 tahun terakhir). |

---

## 6. Usulan Struktur Database

> [!IMPORTANT]
> Struktur di bawah dirancang untuk **Supabase (PostgreSQL)**. Jika menggunakan Firebase (Firestore), konversi tabel menjadi collection dan kolom menjadi field dokumen.

### 6.1 Entity Relationship Diagram

```mermaid
erDiagram
    MEMBERS ||--o{ EMERGENCY_CONTACTS : has
    MEMBERS ||--o{ SOCIAL_MEDIA_LINKS : has
    MEMBERS ||--o{ MEMBER_LOGS : has
    ADMINS ||--o{ MEMBER_LOGS : writes

    MEMBERS {
        uuid id PK
        text full_name
        text nik
        text address
        text phone
        text occupation
        text verification_photo_url
        text commitment_text
        enum status
        timestamp registered_at
        timestamp updated_at
    }

    EMERGENCY_CONTACTS {
        uuid id PK
        uuid member_id FK
        text name
        text relationship
        text phone
        text address
    }

    SOCIAL_MEDIA_LINKS {
        uuid id PK
        uuid member_id FK
        text platform
        text profile_url
    }

    MEMBER_LOGS {
        uuid id PK
        uuid member_id FK
        uuid admin_id FK
        text action
        text note
        timestamp created_at
    }

    ADMINS {
        uuid id PK
        text email
        text name
        timestamp created_at
    }
```

### 6.2 Detail Tabel

#### Tabel `members`

```sql
CREATE TABLE members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name       TEXT NOT NULL,
    nik             TEXT NOT NULL UNIQUE,
    address         TEXT NOT NULL,
    phone           TEXT NOT NULL,
    occupation      TEXT,
    verification_photo_url TEXT,           -- path di Supabase Storage
    commitment_text TEXT,                  -- teks janji yang di-generate
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'verified', 'rejected')),
    registered_at   TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
```

#### Tabel `emergency_contacts`

```sql
CREATE TABLE emergency_contacts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    relationship    TEXT NOT NULL,          -- e.g., 'Orang Tua', 'Saudara'
    phone           TEXT NOT NULL,
    address         TEXT
);
```

#### Tabel `social_media_links`

```sql
CREATE TABLE social_media_links (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    platform        TEXT NOT NULL
                    CHECK (platform IN ('facebook', 'instagram', 'tiktok', 'twitter')),
    profile_url     TEXT NOT NULL
);
```

#### Tabel `member_logs`

```sql
CREATE TABLE member_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    admin_id        UUID REFERENCES admins(id),
    action          TEXT NOT NULL,          -- 'status_change', 'note_added', 'flagged'
    note            TEXT,                   -- detail catatan/alasan
    created_at      TIMESTAMPTZ DEFAULT now()
);
```

#### Tabel `admins`

```sql
CREATE TABLE admins (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id    UUID UNIQUE NOT NULL,   -- referensi ke auth.users Supabase
    email           TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now()
);
```

### 6.3 Row Level Security (RLS) Policies

```sql
-- Members: user bisa insert, hanya admin bisa select/update
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register"
    ON members FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can view members"
    ON members FOR SELECT
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

CREATE POLICY "Only admins can update members"
    ON members FOR UPDATE
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Storage: foto hanya bisa diakses admin
-- (dikonfigurasi via Supabase Dashboard → Storage → Policies)
```

---

## 7. Tech Stack Summary

```
┌──────────────────────────────────────────────────────┐
│                    VERCEL (Hosting)                   │
│  ┌────────────────────────────────────────────────┐  │
│  │              NEXT.js (Frontend)                 │  │
│  │  ┌──────────┐ ┌──────────┐ ┌───────────────┐  │  │
│  │  │ Landing  │ │ Multi-   │ │ Admin         │  │  │
│  │  │ Page     │ │ Step Form│ │ Dashboard     │  │  │
│  │  └──────────┘ └──────────┘ └───────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
│                         │                            │
│  ┌────────────────────────────────────────────────┐  │
│  │              SUPABASE (Backend)                 │  │
│  │  ┌──────┐  ┌─────────┐  ┌──────────────────┐  │  │
│  │  │ Auth │  │PostgreSQL│  │ Storage (Photos) │  │  │
│  │  │      │  │  + RLS   │  │ Private Bucket   │  │  │
│  │  └──────┘  └─────────┘  └──────────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
│                         │                            │
│           ┌─────────────────────────┐                │
│           │  WhatsApp (Video Relay) │                │
│           │  via wa.me Deep Link    │                │
│           └─────────────────────────┘                │
└──────────────────────────────────────────────────────┘
```

---

## 8. Milestones & Prioritas Development

| Fase   | Deliverable                                      | Estimasi   |
|--------|--------------------------------------------------|------------|
| **v0.1** | Setup project Next.js + Supabase + Auth         | 1 hari     |
| **v0.2** | Landing page + Form multi-step (Step 1–3)       | 2–3 hari   |
| **v0.3** | Upload foto + kompresi + Video commitment flow  | 2 hari     |
| **v0.4** | Admin dashboard (login, tabel, detail, aksi)    | 3 hari     |
| **v0.5** | RLS + security hardening + testing              | 1–2 hari   |
| **v1.0** | Domain setup + deploy ke Vercel + UAT           | 1 hari     |

> **Total estimasi: 10–12 hari kerja**

---

## 9. Risiko & Mitigasi

| Risiko                                       | Dampak   | Mitigasi                                                                |
|----------------------------------------------|----------|-------------------------------------------------------------------------|
| Storage Supabase penuh                       | Tinggi   | Compress foto < 500 KB, limit 1 foto/pendaftar, video via WA           |
| User fake/asal daftar                        | Sedang   | Friksi multi-step + foto verifikasi manual                              |
| Admin kewalahan review                       | Sedang   | Filter & search di dashboard, statistik overview                        |
| Data bocor                                   | Tinggi   | RLS, private bucket, NIK masking, HTTPS (default Vercel)                |
| Free tier Supabase dihentikan                | Rendah   | Backup berkala, migrasi ke self-hosted PostgreSQL jika perlu            |

---

## 10. Out of Scope (v1.0)

Fitur-fitur berikut **tidak** termasuk dalam versi pertama:

- ❌ Pembayaran online / integrasi payment gateway
- ❌ Sistem undian arisan otomatis
- ❌ Notifikasi otomatis (email/push notification)
- ❌ e-KYC / verifikasi identitas via API pihak ketiga
- ❌ Multi-grup arisan (v1.0 hanya 1 grup)
- ❌ Fitur chat dalam aplikasi

---

*Dokumen ini siap dijadikan panduan development. Selamat coding!* 🚀
