-- Stop students reading quiz answers.
--
-- Before: "quiz_questions_select_authenticated" (USING true) let any signed-in
-- user read every row, and the table-level SELECT grant meant enrolled
-- students could read correct_answer / explanation through the REST API.
--
-- After:
--   * row access: enrolled students (existing legacy policy) + staff (new);
--   * column access: anon/authenticated can no longer SELECT correct_answer or
--     explanation. Writes are untouched, so /admin/quizzes inserts still work.
--   * staff read the answer key through public.quiz_answer_key(quiz_id).
--
-- Consequence for clients: `select('*')` on quiz_questions now fails with
-- "permission denied" — list the public columns explicitly.

drop policy if exists "quiz_questions_select_authenticated" on public.quiz_questions;

-- Staff lost row access with the policy above; also needed so an INSERT that
-- asks for RETURNING rows passes the SELECT check.
drop policy if exists "quiz_questions_select_staff" on public.quiz_questions;
create policy "quiz_questions_select_staff" on public.quiz_questions
  for select to authenticated using (is_admin());

-- Column-level revoke does nothing while a table-level SELECT grant exists,
-- so drop the table grant and re-grant only the safe columns.
revoke select on public.quiz_questions from anon, authenticated;
grant select (id, quiz_id, question, question_type, options, points, order_index)
  on public.quiz_questions to authenticated;

-- Answer key for staff. SECURITY DEFINER bypasses the column revoke, so the
-- is_admin() check inside is the only gate.
create or replace function public.quiz_answer_key(p_quiz_id uuid)
returns table (question_id uuid, correct_answer text, explanation text)
language sql
stable
security definer
set search_path = ''
as $$
  select q.id, q.correct_answer, q.explanation
    from public.quiz_questions q
   where q.quiz_id = p_quiz_id
     and public.is_admin()
   order by q.order_index;
$$;

revoke all on function public.quiz_answer_key(uuid) from public, anon;
grant execute on function public.quiz_answer_key(uuid) to authenticated;
