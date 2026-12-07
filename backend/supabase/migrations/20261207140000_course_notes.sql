-- Class notes: staff post study notes per course (/admin/notes); enrolled
-- students read them (/dashboard/notes). Separate from public.notes, which
-- holds each student's private per-lesson notes.

create table if not exists public.course_notes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  content text,
  link_url text check (link_url is null or link_url ~* '^https?://'),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists course_notes_course_id_idx on public.course_notes (course_id);

alter table public.course_notes enable row level security;

grant select, insert, update, delete on public.course_notes to authenticated;

drop policy if exists "course_notes_select_enrolled" on public.course_notes;
create policy "course_notes_select_enrolled" on public.course_notes
  for select to authenticated using (is_enrolled(course_id) or is_admin());

drop policy if exists "course_notes_insert_staff" on public.course_notes;
create policy "course_notes_insert_staff" on public.course_notes
  for insert to authenticated with check (is_admin());

drop policy if exists "course_notes_update_staff" on public.course_notes;
create policy "course_notes_update_staff" on public.course_notes
  for update to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "course_notes_delete_staff" on public.course_notes;
create policy "course_notes_delete_staff" on public.course_notes
  for delete to authenticated using (is_admin());
