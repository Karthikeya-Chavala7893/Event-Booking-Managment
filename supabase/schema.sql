-- ============================================================
-- PROJECT-BOOKING — COMPLETE SUPABASE SCHEMA
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================


-- ────────────────────────────────────────────────────────────
-- 0. EXTENSIONS
-- ────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ────────────────────────────────────────────────────────────
-- 1. PROFILES  (linked 1-to-1 with auth.users)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT,
  email       TEXT,
  role        TEXT CHECK (role IN ('student', 'faculty')) NOT NULL DEFAULT 'student',
  department  TEXT,
  verified    BOOLEAN DEFAULT false,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'Public profile for every registered user, auto-created on signup.';


-- ────────────────────────────────────────────────────────────
-- 2. EVENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT NOT NULL,
  department        TEXT,
  category          TEXT,
  date              TIMESTAMPTZ,
  time              TEXT,
  venue             TEXT,
  venue_lat         FLOAT DEFAULT 13.1554,
  venue_lng         FLOAT DEFAULT 80.1259,
  price             NUMERIC DEFAULT 0,
  total_tickets     INT,
  available_tickets INT,
  image_url         TEXT,
  description       TEXT,
  tags              TEXT[],
  organizer_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  featured          BOOLEAN DEFAULT false,
  status            TEXT CHECK (status IN ('active', 'sold-out', 'cancelled')) DEFAULT 'active',
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.events IS 'All campus events — workshops, fests, seminars, etc.';

CREATE INDEX IF NOT EXISTS idx_events_date     ON public.events (date);
CREATE INDEX IF NOT EXISTS idx_events_category ON public.events (category);
CREATE INDEX IF NOT EXISTS idx_events_status   ON public.events (status);


-- ────────────────────────────────────────────────────────────
-- 3. BOOKINGS
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bookings (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  event_id     UUID REFERENCES public.events(id)   ON DELETE CASCADE NOT NULL,
  full_name    TEXT,
  email        TEXT,
  phone        TEXT,
  student_id   TEXT,
  qty          INT NOT NULL DEFAULT 1,
  total_price  NUMERIC DEFAULT 0,
  status       TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'pending')),
  qr_code_data TEXT,
  payment_id   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.bookings IS 'One row per ticket purchase / reservation.';

CREATE INDEX IF NOT EXISTS idx_bookings_user  ON public.bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_event ON public.bookings (event_id);


-- ============================================================
-- ROW LEVEL SECURITY  (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;


-- ── PROFILES ────────────────────────────────────────────────

-- Any authenticated user can read any profile (for organizer names, etc.)
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  USING (auth.role() = 'authenticated');

-- Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow the trigger function to insert (runs as SECURITY DEFINER)
CREATE POLICY "profiles_insert_trigger"
  ON public.profiles FOR INSERT
  WITH CHECK (true);


-- ── EVENTS ──────────────────────────────────────────────────

-- Any authenticated user can read all events
CREATE POLICY "events_select_authenticated"
  ON public.events FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only faculty can insert events
CREATE POLICY "events_insert_faculty"
  ON public.events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'faculty'
    )
  );

-- Only the organizer (faculty) can update their own events
CREATE POLICY "events_update_faculty_own"
  ON public.events FOR UPDATE
  USING (
    organizer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'faculty'
    )
  )
  WITH CHECK (
    organizer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'faculty'
    )
  );

-- Only the organizer (faculty) can delete their own events
CREATE POLICY "events_delete_faculty_own"
  ON public.events FOR DELETE
  USING (
    organizer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'faculty'
    )
  );


-- ── BOOKINGS ────────────────────────────────────────────────

-- Users can read their own bookings
CREATE POLICY "bookings_select_own"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

-- Faculty can read ALL bookings (for dashboard pie chart + analytics)
CREATE POLICY "bookings_select_faculty_all"
  ON public.bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'faculty'
    )
  );

-- Users can create bookings for themselves
CREATE POLICY "bookings_insert_own"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update (cancel) their own bookings
CREATE POLICY "bookings_update_own"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- ============================================================
-- TRIGGER: Auto-create profile on signup
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, department, verified)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name',       ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'role',       'student'),
    COALESCE(NEW.raw_user_meta_data ->> 'department', ''),
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- SEED DATA: Insert the 6 default events
-- ============================================================

INSERT INTO public.events (title, department, category, date, time, venue, price, total_tickets, available_tickets, description, tags, featured, status)
VALUES
  (
    'CodeStorm: Competitive Coding Challenge',
    'Dept. of Computer Science & Engineering',
    'Technology',
    '2025-06-15T09:00:00Z',
    '09:00 AM – 06:00 PM',
    'Advanced Computing Lab, CSE Block',
    100, 200, 48,
    'Gear up for CodeStorm — an adrenaline-fueled competitive coding marathon where the sharpest minds on campus battle it out across 5 progressively challenging rounds. From algorithmic puzzles and data structure showdowns to real-time debugging sprints, this event pushes your problem-solving skills to the absolute limit.',
    ARRAY['Coding', 'DSA', 'Competitive Programming'],
    true, 'active'
  ),
  (
    'InnoVerse: Annual Project Expo',
    'Dept. of Electronics & Communication',
    'Technology',
    '2025-07-02T10:00:00Z',
    '10:00 AM – 05:00 PM',
    'Innovation Hub, Main Campus',
    120, 300, 142,
    'InnoVerse is the university''s flagship annual project exhibition, where students from every engineering discipline showcase their capstone projects, research prototypes, and startup MVPs to an audience of industry leaders, venture capitalists, and faculty evaluators.',
    ARRAY['Innovation', 'Projects', 'Exhibition'],
    true, 'active'
  ),
  (
    'BrainWave: National Technical Quiz',
    'Dept. of Information Technology',
    'Technology',
    '2025-07-18T14:00:00Z',
    '02:00 PM – 06:00 PM',
    'Seminar Hall A, Academic Block',
    150, 150, 23,
    'Think you know technology inside out? BrainWave is a high-stakes national-level technical quiz competition designed to test your knowledge across the entire spectrum of computer science.',
    ARRAY['Quiz', 'Technology', 'Competition'],
    false, 'active'
  ),
  (
    'PixelCraft: Web Designing Championship',
    'Dept. of Computer Science & Engineering',
    'Workshop',
    '2025-08-05T10:00:00Z',
    '10:00 AM – 04:00 PM',
    'Digital Design Lab, CSE Block',
    180, 100, 45,
    'PixelCraft challenges aspiring designers and frontend developers to craft stunning, fully responsive websites from scratch under a ticking clock.',
    ARRAY['Web Design', 'UI/UX', 'Frontend'],
    false, 'active'
  ),
  (
    'RoboForge: Hands-On Robotics Workshop',
    'Dept. of Mechanical Engineering',
    'Workshop',
    '2025-08-20T09:00:00Z',
    '09:00 AM – 05:00 PM',
    'Robotics Lab, Engineering Block',
    200, 80, 18,
    'RoboForge is an intensive hands-on robotics workshop where participants learn to design, build, and program autonomous robots from the ground up.',
    ARRAY['Robotics', 'Arduino', 'Engineering'],
    true, 'active'
  ),
  (
    'Taal: Cultural Dance Festival',
    'Department of Cultural Affairs',
    'Cultural',
    '2025-09-10T18:00:00Z',
    '06:00 PM – 10:00 PM',
    'Open Air Theatre, South Campus',
    150, 500, 210,
    'Taal is the university''s most anticipated cultural extravaganza — a spectacular evening celebrating the rich tapestry of Indian dance forms alongside contemporary global styles.',
    ARRAY['Dance', 'Culture', 'Festival'],
    false, 'active'
  );


-- ============================================================
-- VERIFICATION QUERIES (run after the script)
-- ============================================================

-- Check trigger exists
SELECT tgname, tgrelid::regclass FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Check all RLS policies
SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;

-- Check tables
SELECT table_name, column_name, data_type FROM information_schema.columns
WHERE table_schema = 'public' AND table_name IN ('profiles', 'events', 'bookings')
ORDER BY table_name, ordinal_position;

-- Check seeded events
SELECT id, title, category, price, available_tickets FROM public.events ORDER BY date;


-- ============================================================
-- ✅ DONE
-- ============================================================
