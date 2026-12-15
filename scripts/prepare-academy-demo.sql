-- Supabase SQL Editor, postgres, intended Academy project only. Run the whole file.
-- Fill the two private labels ONLY in a private copy. Never commit the filled file.
begin;
set local lock_timeout = '5s';
lock table public.departments, public.profiles, public.use_cases in share row exclusive mode;

create temporary table demo_people (
  code text primary key, original text, department text, expected_role text,
  display_name text unique, uid uuid unique
) on commit drop;

insert into demo_people (code, original, department, expected_role, display_name) values
('01','<NAME_A>','Sales','employee','Demo Employee 01'),
('02','<NAME_A>','HR','employee','Demo Employee 02'),
('03','<NAME_B>','IT','employee','Demo Employee 03'),
('a','QA Test Employee','IT','employee',null),
('b','Test 4','HR','employee',null),
('c','Emloyee3','IT','employee',null),
('d','Test Employee','IT','employee',null),
('m','QA Test Manager','IT','manager',null);

-- A scalar subquery rejects duplicate matches. Missing and mixed states fail below.
update demo_people x set uid = (
  select p.id from public.profiles p join public.departments d on d.id=p.department_id
  where p.full_name in (x.original,x.display_name)
    and p.role=x.expected_role and d.name=x.department
);

create temporary table demo_plan (
  author text references demo_people(code), title text primary key, problem text,
  department text, tool text, hours numeric, status text, comment_text text
) on commit drop;
-- NULL problems denote the three originals. Never update them.
insert into demo_plan values
('m','Meeting summaries',null,'Marketing','ChatGPT',2,'Testing',null),
('a','Customer support automation',null,'Sales','Copilot',2,'In use',null),
('c','Automated monthly reports',null,'Finance','Gemini',7.25,'In use',null),
('a','Invoice grouping','Manual sorting delays month-end review','Finance','Claude',2.5,'In use','Check exceptions weekly.'),
('b','Quote summaries','Reps retype lengthy quote notes','Sales','ChatGPT',1.25,'In use','Keep human sign-off.'),
('a','Ticket labels','Support requests reach the wrong queue','IT','Copilot',3,'Testing','Compare with manual labels.'),
('b','Welcome guide','Starters receive inconsistent instructions','HR','Gemini',1,'Idea',null),
('a','Campaign variants','Teams rewrite the same brief','Marketing','Other',0.75,'In use','Retain brand review.'),
('b','Expense flags','Duplicate receipts escape review','Finance','Gemini',0,'Rejected','Too many false flags.'),
('a','Follow-up drafts','Meeting actions are missed','Sales','Copilot',2,'Testing','Check dates before sending.'),
('b','Incident digest','Shift handovers omit key events','IT','Claude',1.5,'In use','Verify against incident logs.'),
('a','Policy summaries','Long updates delay staff briefings','HR','ChatGPT',1.75,'Testing','Compare with source policy.');

create temporary view demo_matches as
select x.title, u.id, x.problem is null as original
from demo_plan x join demo_people a on a.code=x.author
join public.departments d on d.name=x.department
join public.use_cases u on u.user_id=a.uid and u.title=x.title
  and u.department_id=d.id and u.ai_tool=x.tool
  and u.hours_saved_per_week=x.hours and u.status=x.status
where (x.problem is null and btrim(u.manager_comment)<>'')
   or (x.problem=u.problem and u.manager_comment is not distinct from x.comment_text);

do $provision$
declare
  r record;
  reviewer uuid;
  new_id uuid;
  changed integer;
  before_rows jsonb;
  n integer := (select count(*) from public.use_cases);
begin
  if current_user <> 'postgres' or
     exists (select from demo_people where original like '<%' or uid is null) or
     (select count(*) from public.profiles) <> 8 or
     (select count(*) from public.departments) <> 5 or
     (select count(distinct title) from demo_matches where original) <> 3 or
     n not in (3,12) then
    raise exception 'Wrong project, missing labels or unexpected baseline. Reconcile before proceeding.';
  end if;

  -- Reject additional names in manager-readable text, even on a rerun.
  if exists (
    select from public.use_cases u cross join demo_people x
    where x.display_name is not null and
      strpos(lower(concat_ws(' ',u.title,u.problem,u.manager_comment)),lower(x.original))>0
  ) or has_any_column_privilege('authenticated','auth.users','SELECT')
    or has_any_column_privilege('authenticated','auth.identities','SELECT') then
    raise exception 'Privacy check failed. Withhold public access.';
  end if;

  select jsonb_agg(to_jsonb(u) order by u.id) into before_rows
  from public.use_cases u join demo_matches m on m.id=u.id where m.original;

  if (select count(*) from pg_trigger where tgrelid='public.use_cases'::regclass
      and tgname in ('guard_use_case_fields','set_use_case_updated_at')
      and tgenabled in ('O','A'))<>2 or current_setting('session_replication_role')<>'origin' then
    raise exception 'Expected active application triggers';
  end if;

  if n=3 then
    update public.profiles p set full_name=x.display_name from demo_people x
      where x.display_name is not null and p.id=x.uid and p.full_name=x.original
        and p.role='employee';
    get diagnostics changed = row_count;
    if changed<>3 then raise exception 'Expected exactly three original employee profiles'; end if;

    select uid into strict reviewer from demo_people where code='m';
    for r in
      select x.*, a.uid, d.id as dept from demo_plan x
      join demo_people a on a.code=x.author join public.departments d on d.name=x.department
      where x.problem is not null
    loop
      if r.author not in ('a','b') then raise exception 'Unexpected author'; end if;
      -- Simulate only the approved synthetic identities inside this transaction.
      -- Enforce real column grants, RLS and all triggers on business writes.
      set local role authenticated;
      perform set_config('request.jwt.claim.sub',r.uid::text,true);
      perform set_config('request.jwt.claims',jsonb_build_object('sub',r.uid,'role','authenticated')::text,true);
      if auth.uid() is distinct from r.uid or private.is_manager() or
         not row_security_active('public.use_cases') then
        raise exception 'Employee context invalid';
      end if;
      insert into public.use_cases(user_id,title,problem,department_id,ai_tool,hours_saved_per_week)
      values(r.uid,r.title,r.problem,r.dept,r.tool,r.hours) returning id into strict new_id;

      if r.status<>'Idea' or r.comment_text is not null then
        perform set_config('request.jwt.claim.sub',reviewer::text,true);
        perform set_config('request.jwt.claims',jsonb_build_object('sub',reviewer,'role','authenticated')::text,true);
        if auth.uid() is distinct from reviewer or private.is_manager() is not true then
          raise exception 'Reviewer context invalid';
        end if;
        update public.use_cases set status=r.status, manager_comment=r.comment_text
          where id=new_id and user_id=r.uid and status='Idea' and manager_comment is null;
        get diagnostics changed = row_count;
        if changed<>1 then raise exception 'Review did not affect one new row'; end if;
      end if;
      reset role;
    end loop;
  end if;

  if (select count(*) from public.use_cases)<>12 or
     (select count(distinct title) from demo_matches)<>12 or
     (select count(*) from public.profiles p join demo_people x on x.uid=p.id
        where p.full_name=x.display_name)<>3 or
     before_rows is distinct from (
       select jsonb_agg(to_jsonb(u) order by u.id)
       from public.use_cases u join demo_matches m on m.id=u.id where m.original
     ) then raise exception 'Unexpected final state. Transaction rejected.'; end if;
  raise notice 'Profiles changed %, submissions added %', case when n=3 then 3 else 0 end,12-n;
end;
$provision$;

-- Review the returned surface names privately before making the account public.
-- Include GraphQL and any additional readable relations or executable functions.
with surfaces as (
select n.nspname as schema_name, c.relname as object_name, 'relation' as kind
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname in ('public','graphql_public','auth') and c.relkind in ('r','p','v','m','f')
  and has_schema_privilege('authenticated', n.oid, 'USAGE')
  and has_any_column_privilege('authenticated', c.oid, 'SELECT')
union all
select n.nspname, p.proname, 'function'
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','graphql_public','auth')
  and has_schema_privilege('authenticated', n.oid, 'USAGE')
  and has_function_privilege('authenticated',p.oid,'EXECUTE')
)
select (select jsonb_agg(s order by schema_name,object_name) from surfaces s) as review_privately,
       count(*) as total, count(distinct department_id) as departments,
       sum(hours_saved_per_week) filter (where status='In use') as weekly_hours,
       count(manager_comment) as comments,
       (select count(*) from public.profiles where full_name in
          ('Demo Employee 01','Demo Employee 02','Demo Employee 03')) as anonymized
from public.use_cases;
commit;
