"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Course, Quiz } from "@/lib/types/database";

type DraftQuestion = { question: string; options: string[]; correct: number };

const emptyQuestion = (): DraftQuestion => ({ question: "", options: ["", "", "", ""], correct: 0 });

const labelCls = "block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5";
const inputCls =
  "w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all";

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [passingScore, setPassingScore] = useState("70");
  const [timeLimit, setTimeLimit] = useState("");
  const [maxAttempts, setMaxAttempts] = useState("3");
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchQuizzes();
    fetchCourses();
  }, []);

  const fetchQuizzes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("quizzes")
      .select(`
        *,
        course:courses(title)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setQuizzes(data as unknown as Quiz[]);
    }
    setLoading(false);
  };

  const fetchCourses = async () => {
    // All courses, including drafts — see the note in admin/sessions.
    const { data, error } = await supabase
      .from("courses")
      .select("id, title, status")
      .order("title", { ascending: true });

    if (!error && data) {
      setCourses(data as Course[]);
    }
  };

  const updateQuestion = (i: number, patch: Partial<DraftQuestion>) =>
    setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)));

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Drop blank options; the correct answer is stored as the option's text.
    const rows = questions.map((q, i) => {
      const options = q.options.map((o) => o.trim());
      const correct = options[q.correct];
      return {
        question: q.question.trim(),
        question_type: "mcq",
        options: options.filter(Boolean),
        correct_answer: correct,
        order_index: i,
      };
    });
    const bad = rows.findIndex((r) => r.options.length < 2 || !r.correct_answer);
    if (bad !== -1) {
      setError(`Question ${bad + 1} needs at least two options and a filled-in correct answer.`);
      return;
    }

    setSubmitting(true);
    try {
      const { data: quiz, error: insertError } = await supabase
        .from("quizzes")
        .insert({
          course_id: courseId,
          title,
          description: description || null,
          passing_score: passingScore ? Number(passingScore) : null,
          time_limit_minutes: timeLimit ? Number(timeLimit) : null,
          max_attempts: maxAttempts ? Number(maxAttempts) : null,
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const { error: questionsError } = await supabase
        .from("quiz_questions")
        .insert(rows.map((r) => ({ ...r, quiz_id: quiz.id })));

      if (questionsError) {
        // Don't leave a quiz with no questions behind.
        await supabase.from("quizzes").delete().eq("id", quiz.id);
        throw new Error(questionsError.message);
      }

      setSuccessMsg("Quiz created successfully!");
      setIsModalOpen(false);
      resetForm();
      fetchQuizzes();
    } catch (err: any) {
      setError(err.message || "Failed to create quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCourseId("");
    setTitle("");
    setDescription("");
    setPassingScore("70");
    setTimeLimit("");
    setMaxAttempts("3");
    setQuestions([emptyQuestion()]);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-container tracking-tight mb-2">Quizzes</h1>
          <p className="text-on-surface-variant">Manage assessments and quizzes.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-base">quiz</span>
          Create Quiz
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-error">error</span>
          <p>{error}</p>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-sm flex items-start gap-3 animate-fade-in">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <p className="font-medium">{successMsg}</p>
        </div>
      )}

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant/30 text-on-surface-variant">
              <tr>
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Course</th>
                <th className="px-6 py-4 font-semibold">Passing score</th>
                <th className="px-6 py-4 font-semibold">Time limit</th>
                <th className="px-6 py-4 font-semibold">Attempts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span>
                  </td>
                </tr>
              ) : quizzes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                    No quizzes found.
                  </td>
                </tr>
              ) : (
                quizzes.map((quiz) => (
                  <tr key={quiz.id} className="hover:bg-surface-container/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-primary-container">{quiz.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface line-clamp-1">{quiz.course?.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface">{quiz.passing_score ?? "—"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface">
                        {quiz.time_limit_minutes ? `${quiz.time_limit_minutes} min` : "No limit"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface">{quiz.max_attempts ?? "Unlimited"}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Quiz Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center">
              <h2 className="text-xl font-bold text-primary-container">Create Quiz</h2>
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateQuiz} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className={labelCls}>Course *</label>
                <select required value={courseId} onChange={(e) => setCourseId(e.target.value)} className={inputCls}>
                  <option value="">Select a Course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                      {course.status && course.status !== "open" ? ` (${course.status.replace(/_/g, " ")})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Quiz Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SQL Joins Checkpoint"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Passing score (%)</label>
                  <input type="number" min={0} max={100} value={passingScore} onChange={(e) => setPassingScore(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Time limit (min)</label>
                  <input type="number" min={1} value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} placeholder="No limit" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Max attempts</label>
                  <input type="number" min={1} value={maxAttempts} onChange={(e) => setMaxAttempts(e.target.value)} placeholder="Unlimited" className={inputCls} />
                </div>
              </div>

              <div className="pt-2 space-y-4">
                {questions.map((q, i) => (
                  <fieldset key={i} className="p-4 border border-outline-variant/30 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={labelCls}>Question {i + 1} *</span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setQuestions((qs) => qs.filter((_, j) => j !== i))}
                          className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
                          aria-label={`Remove question ${i + 1}`}
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={q.question}
                      onChange={(e) => updateQuestion(i, { question: e.target.value })}
                      placeholder="e.g. Which JOIN keeps unmatched rows from the left table?"
                      className={inputCls}
                    />
                    {q.options.map((opt, k) => (
                      <label key={k} className="flex items-center gap-3">
                        <input
                          type="radio"
                          name={`correct-${i}`}
                          checked={q.correct === k}
                          onChange={() => updateQuestion(i, { correct: k })}
                          aria-label={`Option ${k + 1} is correct`}
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            updateQuestion(i, { options: q.options.map((o, m) => (m === k ? e.target.value : o)) })
                          }
                          placeholder={`Option ${k + 1}`}
                          className={inputCls}
                        />
                      </label>
                    ))}
                    <p className="text-xs text-on-surface-variant">Select the radio button next to the correct answer. Blank options are ignored.</p>
                  </fieldset>
                ))}
                <button
                  type="button"
                  onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}
                  className="flex items-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface rounded-xl text-sm font-medium hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                  Add Question
                </button>
              </div>

              <div className="pt-4 border-t border-outline-variant/20 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); resetForm(); }}
                  className="px-4 py-2 border border-outline-variant text-on-surface rounded-xl text-sm font-medium hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {submitting && <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>}
                  <span>{submitting ? "Creating..." : "Create"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
