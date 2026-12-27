-- Non-destructive migration: enable Row Level Security on existing PRERANA Supabase tables.
-- Safe to run on live database; preserves all existing opportunities and data.

ALTER TABLE public.students ADD COLUMN IF NOT EXISTS email_unsubscribed BOOLEAN NOT NULL DEFAULT FALSE;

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
