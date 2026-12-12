BEGIN;

INSERT INTO public.departments (name)
VALUES
    ('Sales'),
    ('Marketing'),
    ('Finance'),
    ('HR'),
    ('IT')
ON CONFLICT (name) DO NOTHING;

COMMIT;
