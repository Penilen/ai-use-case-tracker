BEGIN;

-- Keep private outside the Data API's exposed schemas.
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_manager() TO authenticated;

CREATE POLICY departments_select_public ON public.departments
    FOR SELECT TO anon, authenticated
    USING (true);

CREATE POLICY profiles_select_own_or_manager ON public.profiles
    FOR SELECT TO authenticated
    USING (id = (SELECT auth.uid()) OR (SELECT private.is_manager()));

CREATE POLICY use_cases_select_own_or_manager ON public.use_cases
    FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_manager()));

CREATE POLICY use_cases_insert_own ON public.use_cases
    FOR INSERT TO authenticated
    WITH CHECK (user_id = (SELECT auth.uid()));

-- The field guard limits managers to review fields on other users' rows.
CREATE POLICY use_cases_update_own_or_manager ON public.use_cases
    FOR UPDATE TO authenticated
    USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_manager()))
    WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT private.is_manager()));

CREATE POLICY use_cases_delete_own ON public.use_cases
    FOR DELETE TO authenticated
    USING (user_id = (SELECT auth.uid()));

GRANT SELECT ON TABLE public.departments TO anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT SELECT, DELETE ON TABLE public.use_cases TO authenticated;

-- Table-level write privileges would override the column restrictions.
REVOKE INSERT, UPDATE ON TABLE public.use_cases FROM PUBLIC, anon, authenticated;

GRANT INSERT (user_id, title, problem, ai_tool, department_id, hours_saved_per_week)
    ON TABLE public.use_cases TO authenticated;

GRANT UPDATE (title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment)
    ON TABLE public.use_cases TO authenticated;

COMMIT;
