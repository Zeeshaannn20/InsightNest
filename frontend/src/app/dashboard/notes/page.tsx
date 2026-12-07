"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { CourseNote } from "@/lib/types/database";

export default function StudentNotesPage() {
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchNotes() {
      // RLS returns only notes for courses this student is enrolled in.
      const { data } = await supabase
        .from("course_notes")
        .select("*, course:courses(title)")
        .order("created_at", { ascending: false });

      if (data) {
        setNotes(data as unknown as CourseNote[]);
      }
      setLoading(false);
    }

    fetchNotes();
  }, [supabase]);

  if (loading) {
    return <div className="flex justify-center items-center h-[50vh]"><span className="material-symbols-outlined animate-spin text-4xl text-secondary">progress_activity</span></div>;
  }

  return (
    <div className="animate-fade-in space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-primary-container mb-2 tracking-tight">Notes</h1>
        <p className="text-on-surface-variant text-base">Class notes and study material from your instructors.</p>
      </div>

      <div className="space-y-4">
        {notes.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-12 text-center">
            <span className="material-symbols-outlined text-5xl text-outline mb-4">sticky_note_2</span>
            <h3 className="text-xl font-bold text-primary-container mb-2">No Notes Yet</h3>
            <p className="text-on-surface-variant">Notes for your courses will appear here.</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-primary-container mb-1">{note.title}</h3>
              <div className="text-xs text-on-surface-variant mb-3 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">auto_stories</span>
                {note.course?.title}
                <span className="mx-1">•</span>
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                {new Date(note.created_at).toLocaleDateString()}
              </div>
              {note.content && (
                <div className="bg-surface-container-low rounded-xl p-4 text-on-surface text-sm leading-relaxed whitespace-pre-wrap border border-outline-variant/20">
                  {note.content}
                </div>
              )}
              {/* The DB check only allows http(s) links; re-check so a bad row can't become a javascript: href. */}
              {note.link_url && /^https?:\/\//i.test(note.link_url) && (
                <a
                  href={note.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
                >
                  <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                  Open attachment
                </a>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
