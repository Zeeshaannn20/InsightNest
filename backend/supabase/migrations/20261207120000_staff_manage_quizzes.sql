-- Let staff (is_admin(): admin or instructor) create, edit and delete quizzes
-- and their questions from /admin/quizzes. Mirrors the assignments_*_staff
-- policies already live on public.assignments. Until now both tables had
-- SELECT policies only, so every insert from the admin panel was rejected.

drop policy if exists "quizzes_insert_staff" on public.quizzes;
create policy "quizzes_insert_staff" on public.quizzes
  for insert to authenticated with check (is_admin());

drop policy if exists "quizzes_update_staff" on public.quizzes;
create policy "quizzes_update_staff" on public.quizzes
  for update to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "quizzes_delete_staff" on public.quizzes;
create policy "quizzes_delete_staff" on public.quizzes
  for delete to authenticated using (is_admin());

drop policy if exists "quiz_questions_insert_staff" on public.quiz_questions;
create policy "quiz_questions_insert_staff" on public.quiz_questions
  for insert to authenticated with check (is_admin());

drop policy if exists "quiz_questions_update_staff" on public.quiz_questions;
create policy "quiz_questions_update_staff" on public.quiz_questions
  for update to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "quiz_questions_delete_staff" on public.quiz_questions;
create policy "quiz_questions_delete_staff" on public.quiz_questions
  for delete to authenticated using (is_admin());
