-- Supabase Schema for Web Pendaftaran Arisan Anti-Kabur

-- 1. Create Tables

CREATE TABLE members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name       TEXT NOT NULL,
    nik             TEXT NOT NULL UNIQUE,
    address         TEXT NOT NULL,
    phone           TEXT NOT NULL,
    occupation      TEXT,
    bank_name       TEXT,                  -- NEW: Nama bank e.g BCA, Mandiri
    bank_account_number TEXT,              -- NEW: Nomor rekening
    verification_photo_url TEXT,           -- path in Supabase Storage
    commitment_text TEXT,                  -- generated commitment text
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'verified', 'rejected')),
    registered_at   TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE emergency_contacts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    relationship    TEXT NOT NULL,          -- e.g., 'Orang Tua', 'Saudara'
    phone           TEXT NOT NULL,
    address         TEXT
);

CREATE TABLE social_media_links (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    platform        TEXT NOT NULL
                    CHECK (platform IN ('facebook', 'instagram', 'tiktok', 'twitter')),
    profile_url     TEXT NOT NULL
);

CREATE TABLE admins (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id    UUID UNIQUE NOT NULL,   -- reference to auth.users Supabase
    email           TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE member_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id       UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    admin_id        UUID REFERENCES admins(id),
    action          TEXT NOT NULL,          -- 'status_change', 'note_added', 'flagged'
    note            TEXT,                   -- details
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE app_settings (
    id              INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Ensure only one row exists
    is_active       BOOLEAN NOT NULL DEFAULT true,                -- Maintenance toggler
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- Initialize default app setting
INSERT INTO app_settings (id, is_active) VALUES (1, true);

-- 2. Row Level Security (RLS) Policies

-- App Settings
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view app settings"
    ON app_settings FOR SELECT
    USING (true);

CREATE POLICY "Only admins can update app settings"
    ON app_settings FOR UPDATE
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Members: anyone can insert, only admins can view/update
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

-- Emergency Contacts
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert emergency contacts"
    ON emergency_contacts FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can view emergency contacts"
    ON emergency_contacts FOR SELECT
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Social Media Links
ALTER TABLE social_media_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert social media links"
    ON social_media_links FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can view social media links"
    ON social_media_links FOR SELECT
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Member Logs
ALTER TABLE member_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view logs"
    ON member_logs FOR SELECT
    USING (auth.uid() IN (SELECT auth_user_id FROM admins));

CREATE POLICY "Only admins can insert logs"
    ON member_logs FOR INSERT
    WITH CHECK (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Admins
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admins"
    ON admins FOR SELECT
    USING (auth.uid() = auth_user_id);

-- 3. Storage Policies
-- Pastikan bucket 'verifications' sudah berstatus terbuat sebelum menjalankan perintah ini!
CREATE POLICY "Anyone can upload verifications photo"
    ON storage.objects FOR INSERT
    WITH CHECK ( bucket_id = 'verifications' );

CREATE POLICY "Only admins can view verifications photo"
    ON storage.objects FOR SELECT
    USING ( 
        bucket_id = 'verifications' 
        AND auth.uid() IN (SELECT auth_user_id FROM public.admins)
    );
