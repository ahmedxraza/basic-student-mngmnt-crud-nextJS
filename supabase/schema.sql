-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Creates the students table with roll_no as the primary key (no auto-increment, no renumbering)

CREATE TABLE IF NOT EXISTS public.students (
  roll_no INTEGER PRIMARY KEY CHECK (roll_no >= 1),
  student_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT NOT NULL,
  student_class TEXT NOT NULL DEFAULT 'MCA Sem 4',
  city TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Disable RLS for simple anon-key CRUD (Option A)
ALTER TABLE public.students DISABLE ROW LEVEL SECURITY;

-- Grant table access to Supabase API roles (required when creating tables via SQL)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.students TO anon, authenticated;
