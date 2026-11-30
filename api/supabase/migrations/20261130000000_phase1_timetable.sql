-- Phase I timetable (client, 30 November 2026: "TIMETABLE WITH BREAK2.docx").
-- * The course outline uses the eight course names from the timetable's course and tutor allocation.
-- * Each class names who leads it, as printed on the timetable (facilitator), which everyone sees.
-- * Tutors with accounts are attached to the classes they teach (class_tutors). Attaching a tutor
--   to a class also adds them to the course, so they can open it. Only the API (service role)
--   reads or writes class_tutors, so RLS is on with no policies.

alter table public.classes
  add column if not exists facilitator text check (facilitator is null or char_length(facilitator) between 1 and 300);

create table if not exists public.class_tutors (
  class_id uuid not null references public.classes (id) on delete cascade,
  tutor_id uuid not null references public.tutors (profile_id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (class_id, tutor_id)
);
create index if not exists class_tutors_tutor_idx on public.class_tutors (tutor_id);
alter table public.class_tutors enable row level security;

-- Course codes: 100 Level ENT 101 to 108, 200 Level ENT 201 to 208, in this order.
update public.programmes
set outline = array[
  'Entrepreneurship and Business Strategy',
  'Digital Marketing',
  'Information Technology (ICT)',
  'Data Analytics',
  'Emerging Technologies (Blockchain, IoT)',
  'Cyber Security and Data Protection',
  'Artificial Intelligence (AI) and Machine Learning',
  'Drone Technology'
]
where slug = 'entrepreneurship-and-innovation';
