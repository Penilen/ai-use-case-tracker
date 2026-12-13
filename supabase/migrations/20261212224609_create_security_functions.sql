BEGIN;

-- Verify postgres owns the application tables and can read profiles without RLS.
SET LOCAL ROLE postgres;

CREATE FUNCTION private.is_manager()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles AS p
        WHERE p.id = auth.uid() AND p.role = 'manager'
    );
$$;

CREATE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    metadata jsonb := NEW.raw_user_meta_data;
    department_uuid uuid;
BEGIN
    IF pg_catalog.jsonb_typeof(metadata -> 'full_name') IS DISTINCT FROM 'string'
       OR (metadata ->> 'full_name') !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'A nonblank full name is required';
    END IF;

    IF pg_catalog.jsonb_typeof(metadata -> 'department_id') IS DISTINCT FROM 'string' THEN
        RAISE EXCEPTION 'A department UUID is required';
    END IF;

    -- The UUID cast rejects malformed input and aborts registration.
    department_uuid := (metadata ->> 'department_id')::uuid;
    IF NOT EXISTS (SELECT 1 FROM public.departments WHERE id = department_uuid) THEN
        RAISE EXCEPTION 'Unknown department';
    END IF;

    INSERT INTO public.profiles (id, full_name, department_id, role)
    VALUES (NEW.id, metadata ->> 'full_name', department_uuid, 'employee');
    RETURN NEW;
END;
$$;

-- Migration 4: name the BEFORE ROW triggers guard_use_case_fields and
-- set_use_case_updated_at so the guard runs first on UPDATE.
CREATE FUNCTION private.guard_use_case_fields()
RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    caller_id uuid := auth.uid();
    manager boolean;
BEGIN
    IF caller_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.user_id IS DISTINCT FROM caller_id
           OR NEW.status IS DISTINCT FROM 'Idea'
           OR NEW.manager_comment IS NOT NULL THEN
            RAISE EXCEPTION 'Invalid author or initial review fields';
        END IF;
        RETURN NEW;
    ELSIF TG_OP <> 'UPDATE' THEN
        RAISE EXCEPTION 'Unsupported use case operation';
    END IF;

    IF ROW(NEW.id, NEW.user_id, NEW.created_at, NEW.updated_at)
       IS DISTINCT FROM ROW(OLD.id, OLD.user_id, OLD.created_at, OLD.updated_at) THEN
        RAISE EXCEPTION 'Cannot change identifiers or timestamps';
    END IF;

    manager := private.is_manager();
    IF OLD.user_id IS DISTINCT FROM caller_id THEN
        IF manager IS NOT TRUE THEN
            RAISE EXCEPTION 'Only managers can review other users'' records';
        END IF;
        IF ROW(NEW.title, NEW.problem, NEW.ai_tool, NEW.department_id, NEW.hours_saved_per_week)
           IS DISTINCT FROM
           ROW(OLD.title, OLD.problem, OLD.ai_tool, OLD.department_id, OLD.hours_saved_per_week) THEN
            RAISE EXCEPTION 'Only review fields may change on another user''s record';
        END IF;
    END IF;

    IF manager IS NOT TRUE AND (
        NEW.status IS DISTINCT FROM OLD.status
        OR NEW.manager_comment IS DISTINCT FROM OLD.manager_comment
    ) THEN
        RAISE EXCEPTION 'Only managers can change review fields';
    END IF;
    RETURN NEW;
END;
$$;

CREATE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := pg_catalog.statement_timestamp();
    RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION
    private.is_manager(),
    private.handle_new_user(),
    private.guard_use_case_fields(),
    private.set_updated_at()
FROM PUBLIC, anon, authenticated, service_role;

-- Migration 5: grant authenticated USAGE on schema private and EXECUTE
-- on private.is_manager() only. Keep private outside Data API exposed schemas.
COMMIT;
