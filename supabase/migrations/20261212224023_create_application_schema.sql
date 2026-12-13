BEGIN;

-- Reserve this schema for internal functions.
CREATE SCHEMA private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE public.departments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE CHECK (name ~ '[^[:space:]]')
);

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    full_name text NOT NULL CHECK (full_name ~ '[^[:space:]]'),
    department_id uuid NOT NULL REFERENCES public.departments (id) ON DELETE RESTRICT,
    role text NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'manager')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.use_cases (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
    title text NOT NULL CHECK (title ~ '[^[:space:]]'),
    problem text NOT NULL CHECK (problem ~ '[^[:space:]]'),
    ai_tool text NOT NULL CHECK (ai_tool IN ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
    department_id uuid NOT NULL REFERENCES public.departments (id) ON DELETE RESTRICT,
    hours_saved_per_week numeric NOT NULL CHECK (
        hours_saved_per_week >= 0
        AND hours_saved_per_week NOT IN ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)
    ),
    status text NOT NULL DEFAULT 'Idea' CHECK (status IN ('Idea', 'Testing', 'In use', 'Rejected')),
    manager_comment text DEFAULT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Keep all three tables closed until the access policies migration.
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.use_cases ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.departments, public.profiles, public.use_cases
    FROM PUBLIC, anon, authenticated, service_role;

CREATE INDEX profiles_department_id_idx ON public.profiles (department_id);
CREATE INDEX use_cases_user_created_at_idx ON public.use_cases (user_id, created_at DESC);
CREATE INDEX use_cases_department_id_idx ON public.use_cases (department_id);

COMMIT;
