-- Class attendance (client, 2 December 2026): admins and tutors see which students joined a class.
-- A student counts as joined when they have the class page open from 15 minutes before the class
-- starts to 15 minutes after it ends. The page checks in every 2 minutes, so `pings` times 2 is
-- roughly how many minutes they stayed. Only the API (service role) reads or writes this table,
-- so RLS is on with no policies.

create table if not exists public.class_attendance (
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.students (profile_id) on delete cascade,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  pings integer not null default 1 check (pings >= 1),
  primary key (class_id, student_id)
);
create index if not exists class_attendance_student_idx on public.class_attendance (student_id);
alter table public.class_attendance enable row level security;

-- One check-in. Check-ins less than 90 seconds apart (a second open tab) do not add time.
create or replace function public.record_attendance(p_class uuid, p_student uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.class_attendance as a (class_id, student_id)
  values (p_class, p_student)
  on conflict (class_id, student_id) do update
    set pings = a.pings + case when now() - a.last_seen_at >= interval '90 seconds' then 1 else 0 end,
        last_seen_at = case when now() - a.last_seen_at >= interval '90 seconds' then now() else a.last_seen_at end;
$$;
revoke all on function public.record_attendance(uuid, uuid) from public, anon, authenticated;
grant execute on function public.record_attendance(uuid, uuid) to service_role;
