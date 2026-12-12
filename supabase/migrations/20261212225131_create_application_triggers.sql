BEGIN;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION private.handle_new_user();

-- PostgreSQL runs BEFORE UPDATE row triggers alphabetically. Keep the guard first.
CREATE TRIGGER guard_use_case_fields
BEFORE INSERT OR UPDATE ON public.use_cases
FOR EACH ROW
EXECUTE FUNCTION private.guard_use_case_fields();

CREATE TRIGGER set_use_case_updated_at
BEFORE UPDATE ON public.use_cases
FOR EACH ROW
EXECUTE FUNCTION private.set_updated_at();

COMMIT;
