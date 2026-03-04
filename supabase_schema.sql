-- Migration SQL for Banca do Zepa

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  last_ip TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create bancas table
CREATE TABLE IF NOT EXISTS bancas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_participants INTEGER NOT NULL DEFAULT 50,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Create inscricoes table
CREATE TABLE IF NOT EXISTS inscricoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banca_id UUID NOT NULL REFERENCES bancas(id) ON DELETE CASCADE,
  twitch_nick TEXT NOT NULL,
  discord_nick TEXT NOT NULL,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(banca_id, twitch_nick),
  UNIQUE(banca_id, discord_nick),
  UNIQUE(banca_id, ip_address)
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bancas ENABLE ROW LEVEL SECURITY;
ALTER TABLE inscricoes ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public can view usernames" ON profiles
  FOR SELECT USING (true);

-- Policies for bancas
CREATE POLICY "Anyone can view public bancas" ON bancas
  FOR SELECT USING (is_public = true);

CREATE POLICY "Admins can manage their own bancas" ON bancas
  FOR ALL USING (auth.uid() = admin_id);

-- Function to handle registration with concurrency safety
CREATE OR REPLACE FUNCTION register_participant(
  p_banca_id UUID,
  p_twitch_nick TEXT,
  p_discord_nick TEXT,
  p_ip_address TEXT
) RETURNS VOID AS $$
DECLARE
  v_current_count INTEGER;
  v_max_participants INTEGER;
  v_is_open BOOLEAN;
BEGIN
  -- Get current state of the banca
  SELECT 
    (SELECT COUNT(*) FROM inscricoes WHERE banca_id = p_banca_id),
    max_participants,
    is_open
  INTO v_current_count, v_max_participants, v_is_open
  FROM bancas
  WHERE id = p_banca_id;

  -- Validations
  IF NOT v_is_open THEN
    RAISE EXCEPTION 'Inscrições para esta banca estão fechadas';
  END IF;

  IF v_current_count >= v_max_participants THEN
    RAISE EXCEPTION 'Esta banca já atingiu o limite de participantes';
  END IF;

  -- Check for existing registration in the same transaction
  IF EXISTS (
    SELECT 1 FROM inscricoes 
    WHERE banca_id = p_banca_id 
    AND (twitch_nick = p_twitch_nick OR discord_nick = p_discord_nick OR ip_address = p_ip_address)
  ) THEN
    RAISE EXCEPTION 'Você já está inscrito nesta banca';
  END IF;

  -- Perform insertion
  INSERT INTO inscricoes (banca_id, twitch_nick, discord_nick, ip_address)
  VALUES (p_banca_id, p_twitch_nick, p_discord_nick, p_ip_address);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policies for inscricoes
CREATE POLICY "Anyone can insert an inscription" ON inscricoes
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM bancas 
      WHERE id = banca_id AND is_open = true
    )
  );

CREATE POLICY "Admins can view inscriptions for their bancas" ON inscricoes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bancas 
      WHERE id = banca_id AND admin_id = auth.uid()
    )
  );

CREATE POLICY "Admins can delete inscriptions for their bancas" ON inscricoes
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM bancas 
      WHERE id = banca_id AND admin_id = auth.uid()
    )
  );
