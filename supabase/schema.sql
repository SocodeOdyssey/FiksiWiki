-- Skema Database FiksiWiki (VS-AFOCS Narrative System)
-- Jalankan di SQL Editor Supabase Anda

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  account_type TEXT DEFAULT 'fiksiwiki',
  coins INTEGER DEFAULT 3,
  is_banned BOOLEAN DEFAULT false,
  is_moderator BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  author_username TEXT NOT NULL,
  submitter_social TEXT,
  name TEXT NOT NULL,
  verse_name TEXT NOT NULL,
  category TEXT NOT NULL,
  claimed_tier TEXT,
  final_tier TEXT,
  profile_img TEXT,
  image_url TEXT,
  dfns TEXT,
  dmg TEXT,
  speed TEXT,
  deskripsi TEXT,
  abilities_fisik TEXT,
  abilities_elemen TEXT,
  abilities_hax TEXT,
  sifat_karakter TEXT,
  pola_pikir TEXT,
  strategi_sering TEXT,
  strategi_1x TEXT,
  visual_proofs JSONB DEFAULT '[]'::jsonb,
  bukti_teks TEXT,
  equipment_standar TEXT,
  equipment_situasional TEXT,
  equipment_wajib TEXT,
  jangkauan TEXT,
  kelemahan TEXT,
  catatan_tambahan TEXT,
  ai_summary JSONB,
  coin_cost INTEGER DEFAULT 1,
  coin_reward INTEGER DEFAULT 0,
  vote_score INTEGER DEFAULT 0,
  community_status TEXT DEFAULT 'ai_audited',
  submission_status TEXT DEFAULT 'PENDING_FOUNDER',
  interview_note TEXT,
  invite_code TEXT,
  voting_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS verses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  author_username TEXT NOT NULL,
  submitter_social TEXT,
  name TEXT NOT NULL,
  hierarchy TEXT,
  notables TEXT,
  submission_status TEXT DEFAULT 'PENDING_FOUNDER',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS character_votes (
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  voter_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  vote_value INTEGER NOT NULL,
  PRIMARY KEY (character_id, voter_id)
);
