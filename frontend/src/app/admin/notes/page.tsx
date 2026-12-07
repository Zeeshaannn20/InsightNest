"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Course, CourseNote } from "@/lib/types/database";

const labelCls = "block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5";
const inputCls =
  "w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all";

export default function AdminNotesPage() {
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchNotes();
    fetchCourses();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("course_notes")
      .select(`
        *,
        course:courses(title)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setNotes(data as unknown as CourseNote[]);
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

  const openEdit = (n: CourseNote) => {
    setEditingId(n.id);
    setCourseId(n.course_id);
    setTitle(n.title);
    setContent(n.content ?? "");
    setLinkUrl(n.link_url ?? "");
    setIsModalOpen(true);
  };

  const handleDelete = async (n: CourseNote) => {
    if (!window.confirm(`Delete "${n.title}"? Students will no longer see it. This cannot be undone.`)) return;
    setError(null);
    setSuccessMsg(null);
    const { data: deleted, error: deleteError } = await supabase.from("course_notes").delete().eq("id", n.id).select("id");
    if (deleteError || !deleted?.length) {
      setError(deleteError?.message ?? "Note was not deleted. Check that you have admin access.");
    } else {
      setSuccessMsg("Note deleted.");
      fetchNotes();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const fields = {
        course_id: courseId,
        title,
        content: content || null,
        link_url: linkUrl.trim() || null,
      };
      // .select() so a write blocked by RLS (0 rows) surfaces as an error.
      const { data: saved, error: saveError } = editingId
        ? await supabase
            .from("course_notes")
            .update({ ...fields, updated_at: new Date().toISOString() })
            .eq("id", editingId)
            .select("id")
        : await supabase.from("course_notes").insert(fields).select("id");

      if (saveError) {
        throw new Error(saveError.message);
      }
      if (!saved?.length) {
        throw new Error("Note was not saved. Check that you have admin access.");
      }

      setSuccessMsg(editingId ? "Note updated successfully!" : "Note created successfully!");
      setIsModalOpen(false);
      resetForm();
      fetchNotes();
    } catch (err: any) {
      setError(err.message || "Failed to save note.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCourseId("");
    setTitle("");
    setContent("");
    setLinkUrl("");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-container tracking-tight mb-2">Notes</h1>
          <p className="text-on-surface-variant">Share class notes and study material with enrolled students.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-base">note_add</span>
          Create Note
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

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant/30 text-on-surface-variant">
              <tr>
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Course</th>
                <th className="px-6 py-4 font-semibold">Added</th>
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
              ) : notes.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                    No notes found.
                  </td>
                </tr>
              ) : (
                notes.map((note) => (
                  <tr key={note.id} className="hover:bg-surface-container/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-primary-container">{note.title}</div>
                      {note.content && (
                        <div className="text-xs text-on-surface-variant truncate max-w-xs">{note.content}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface line-clamp-1">{note.course?.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-on-surface">{new Date(note.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(note)}
                          className="p-1.5 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
                          aria-label={`Edit ${note.title}`}
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-base">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(note)}
                          className="p-1.5 hover:bg-error-container rounded-lg text-error transition-colors"
                          aria-label={`Delete ${note.title}`}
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

      {/* Create / Edit Note Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center">
              <h2 className="text-xl font-bold text-primary-container">{editingId ? "Edit Note" : "Create Note"}</h2>
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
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
                <label className={labelCls}>Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Week 3 — SQL Joins cheat sheet"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Notes</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write or paste the notes here..."
                  rows={10}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Link (PDF, Google Drive, slides)</label>
                <input
                  type="url"
                  pattern="https?://.*"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className={inputCls}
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
