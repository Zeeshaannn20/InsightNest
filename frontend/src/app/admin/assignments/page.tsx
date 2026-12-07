"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Assignment, Course } from "@/lib/types/database";

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [deadline, setDeadline] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchAssignments();
    fetchCourses();
  }, []);

  const fetchAssignments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("assignments")
      .select(`
        *,
        course:courses(title)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setAssignments(data as unknown as Assignment[]);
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

  const openEdit = (a: Assignment) => {
    setEditingId(a.id);
    setCourseId(a.course_id);
    setTitle(a.title);
    setInstructions(a.description ?? "");
    // datetime-local wants local "YYYY-MM-DDTHH:mm", not UTC ISO.
    const d = a.due_date ? new Date(a.due_date) : null;
    setDeadline(d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
    setIsModalOpen(true);
  };

  const handleDelete = async (a: Assignment) => {
    if (!window.confirm(`Delete "${a.title}"? All student submissions for it will be deleted too. This cannot be undone.`)) return;
    setError(null);
    setSuccessMsg(null);
    const { data: deleted, error: deleteError } = await supabase.from("assignments").delete().eq("id", a.id).select("id");
    if (deleteError || !deleted?.length) {
      setError(deleteError?.message ?? "Assignment was not deleted. Check that you have admin access.");
    } else {
      setSuccessMsg("Assignment deleted.");
      fetchAssignments();
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error("Unauthorized user session.");
      }

      const fields = {
        course_id: courseId,
        title,
        description: instructions || null,
        due_date: deadline ? new Date(deadline).toISOString() : null,
      };
      // .select() so an update blocked by RLS (0 rows) surfaces as an error.
      const { data: saved, error: saveError } = editingId
        ? await supabase.from("assignments").update(fields).eq("id", editingId).select("id")
        : await supabase.from("assignments").insert(fields).select("id");

      if (saveError) {
        throw new Error(saveError.message);
      }
      if (!saved?.length) {
        throw new Error("Assignment was not saved. Check that you have admin access.");
      }

      setSuccessMsg(editingId ? "Assignment updated successfully!" : "Assignment created successfully!");
      setIsModalOpen(false);
      resetForm();
      fetchAssignments();
    } catch (err: any) {
      setError(err.message || "Failed to save assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCourseId("");
    setTitle("");
    setInstructions("");
    setDeadline("");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-container tracking-tight mb-2">Assignments</h1>
          <p className="text-on-surface-variant">View and manage homework assignments for your classes.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-base">assignment_add</span>
          Create Assignment
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-sm flex items-start gap-3 animate-shake">
          <span className="material-symbols-outlined text-error">error</span>
          <p className="font-medium">{error}</p>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-sm flex items-start gap-3 animate-fade-in">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <p className="font-medium">{successMsg}</p>
        </div>
      )}

      {/* Assignments Table */}
      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant/30 text-on-surface-variant">
              <tr>
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Course</th>
                <th className="px-6 py-4 font-semibold">Deadline</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span>
                  </td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                    No assignments found.
                  </td>
                </tr>
              ) : (
                assignments.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-surface-container/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-primary-container">{assignment.title}</div>
                      {assignment.description && (
                        <div className="text-xs text-on-surface-variant truncate max-w-xs">{assignment.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface line-clamp-1">{assignment.course?.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface">
                        {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : "No deadline"}
                      </div>
                      {assignment.due_date && (
                        <div className="text-xs text-on-surface-variant">
                          {new Date(assignment.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(assignment)}
                          className="p-1.5 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
                          aria-label={`Edit ${assignment.title}`}
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-base">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(assignment)}
                          className="p-1.5 hover:bg-error-container rounded-lg text-error transition-colors"
                          aria-label={`Delete ${assignment.title}`}
                          title="Delete"
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Assignment Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center">
              <h2 className="text-xl font-bold text-primary-container">{editingId ? "Edit Assignment" : "Create Assignment"}</h2>
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Course *
                </label>
                <select
                  required
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface transition-all"
                >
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
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Linear Regression Homework"
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Instructions
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Provide details on submission format, deliverables, etc..."
                  rows={4}
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Deadline Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface transition-all"
                />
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
                  <span>{submitting ? "Saving..." : editingId ? "Save" : "Create"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
