-- PRERANA PostgreSQL / Supabase Schema with Row Level Security (RLS)
-- Run in Supabase SQL Editor (https://supabase.com -> SQL Editor -> New Query)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Students table (id stores Supabase Auth UUID string auth.uid()::text for real users)
CREATE TABLE IF NOT EXISTS public.students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    branch TEXT NOT NULL,
    degree TEXT NOT NULL,
    year INTEGER NOT NULL CHECK (year >= 1 AND year <= 6),
    cgpa DOUBLE PRECISION NOT NULL DEFAULT 7.5,
    cgpa_scale TEXT NOT NULL DEFAULT '10' CHECK (cgpa_scale IN ('10', 'percentage')),
    location TEXT NOT NULL,
    open_to_remote BOOLEAN NOT NULL DEFAULT TRUE,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    interests JSONB NOT NULL DEFAULT '[]'::jsonb,
    career_goal TEXT NOT NULL DEFAULT '',
    preferred_types JSONB NOT NULL DEFAULT '[]'::jsonb,
    experience_level TEXT NOT NULL DEFAULT 'Beginner' CHECK (experience_level IN ('Beginner', 'Intermediate', 'Advanced')),
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    email_unsubscribed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_is_current ON public.students (is_current);

-- 2. Opportunities table (public read for approved rows; never auto-deleted)
CREATE TABLE IF NOT EXISTS public.opportunities (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    organization TEXT NOT NULL,
    type TEXT NOT NULL,
    mode TEXT NOT NULL,
    location TEXT NOT NULL,
    deadline_days_offset INTEGER NOT NULL DEFAULT 0,
    deadline DATE,
    posted_at_days_offset INTEGER NOT NULL DEFAULT 0,
    posted_at DATE,
    date_checked DATE,
    description TEXT NOT NULL,
    benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
    apply_url TEXT NOT NULL,
    official_url TEXT,
    skills_required JSONB NOT NULL DEFAULT '[]'::jsonb,
    interests_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    eligibility JSONB NOT NULL DEFAULT '{}'::jsonb,
    stipend_or_prize TEXT,
    source_name TEXT NOT NULL DEFAULT 'official_verified',
    source_url TEXT,
    external_id TEXT,
    approval_status TEXT NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('approved', 'pending', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_opportunities_approval_status ON public.opportunities (approval_status);
CREATE INDEX IF NOT EXISTS idx_opportunities_type ON public.opportunities (type);
CREATE UNIQUE INDEX IF NOT EXISTS idx_opportunities_source_external_id
    ON public.opportunities (source_name, external_id)
    WHERE external_id IS NOT NULL;

-- 3. Saved Items table
CREATE TABLE IF NOT EXISTS public.saved_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, opportunity_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_items_student_id ON public.saved_items (student_id);

-- 4. Applications table
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'applied',
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, opportunity_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_student_id ON public.applications (student_id);

-- 5. Daily Deadline Email Reminder Log
CREATE TABLE IF NOT EXISTS public.deadline_reminder_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    sent_date DATE NOT NULL DEFAULT CURRENT_DATE,
    recipient_email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent',
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, opportunity_id, sent_date)
);

CREATE INDEX IF NOT EXISTS idx_reminder_logs_student_date ON public.deadline_reminder_logs (student_id, sent_date);

-- 6. Row Level Security (RLS) on user tables & public opportunities read access
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deadline_reminder_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "students_select_own" ON public.students;
CREATE POLICY "students_select_own" ON public.students
    FOR SELECT TO authenticated
    USING (auth.uid()::text = id AND is_demo = FALSE);

DROP POLICY IF EXISTS "students_insert_own" ON public.students;
CREATE POLICY "students_insert_own" ON public.students
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid()::text = id AND is_demo = FALSE);

DROP POLICY IF EXISTS "students_update_own" ON public.students;
CREATE POLICY "students_update_own" ON public.students
    FOR UPDATE TO authenticated
    USING (auth.uid()::text = id AND is_demo = FALSE)
    WITH CHECK (auth.uid()::text = id AND is_demo = FALSE);

DROP POLICY IF EXISTS "students_delete_own" ON public.students;
CREATE POLICY "students_delete_own" ON public.students
    FOR DELETE TO authenticated
    USING (auth.uid()::text = id AND is_demo = FALSE);

DROP POLICY IF EXISTS "saved_items_own_all" ON public.saved_items;
CREATE POLICY "saved_items_own_all" ON public.saved_items
    FOR ALL TO authenticated
    USING (auth.uid()::text = student_id)
    WITH CHECK (auth.uid()::text = student_id);

DROP POLICY IF EXISTS "applications_own_all" ON public.applications;
CREATE POLICY "applications_own_all" ON public.applications
    FOR ALL TO authenticated
    USING (auth.uid()::text = student_id)
    WITH CHECK (auth.uid()::text = student_id);

DROP POLICY IF EXISTS "reminder_logs_select_own" ON public.deadline_reminder_logs;
CREATE POLICY "reminder_logs_select_own" ON public.deadline_reminder_logs
    FOR SELECT TO authenticated
    USING (auth.uid()::text = student_id);

DROP POLICY IF EXISTS "opportunities_public_read" ON public.opportunities;
CREATE POLICY "opportunities_public_read" ON public.opportunities
    FOR SELECT TO anon, authenticated
    USING (approval_status = 'approved');

-- 7. Ensure Supabase service_role (used by FastAPI backend) has full privileges
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO service_role;
