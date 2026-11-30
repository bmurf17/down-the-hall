"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addBookNote } from "@/functions/addBookNote";
import { useToast } from "@/hooks/use-toast";
import { InsertBookNote } from "@/lib/schema";
import { Book } from "@/types/book";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Textarea } from "../ui/textarea";
import { EmptyState } from "../shared/EmptyState";
import { BookOpen } from "lucide-react";

interface Props {
  dbBookInfo: Book | null;
}

export default function Notes({ dbBookInfo }: Props) {
  const [newNote, setNewNote] = useState("");
  const [pageNumber, setPageNumber] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const router = useRouter();
  const { toast } = useToast();

  const handleAddNote = async () => {
    if (newNote.trim() === "" || isSaving) return;

    const noteToAdd: Omit<InsertBookNote, "id" | "updatedDate" | "userId"> = {
      bookId: dbBookInfo?.book?.id,
      note: newNote,
      pageNumber: pageNumber,
      series: dbBookInfo?.book?.seriesName,
    };

    setIsSaving(true);
    try {
      await addBookNote(noteToAdd, dbBookInfo?.book?.hardcoverId || 0);
      setNewNote("");
      setPageNumber(null);
      router.refresh();
    } catch {
      toast({
        title: "Couldn't save note",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const notes = dbBookInfo?.book_notes || [];

  return (
    <div className="max-w-2xl">
      <div className="space-y-3">
        <p className="eyebrow text-[9px] text-muted-foreground">New note</p>
        <Textarea
          className="min-h-28"
          placeholder="Write a thought, a line you want to keep, or a question."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="number"
            inputMode="numeric"
            className="min-h-11 sm:max-w-40"
            placeholder="Page (optional)"
            value={pageNumber || ""}
            onChange={(e) =>
              setPageNumber(e.target.value ? parseInt(e.target.value) : null)
            }
          />
          <Button
            className="min-h-11 sm:ml-auto"
            onClick={handleAddNote}
            disabled={isSaving}
          >
            {isSaving ? "Saving…" : "Add note"}
          </Button>
        </div>
      </div>

      {notes.length > 0 ? (
        <ol className="mt-8 border-t border-foreground/20">
          {notes.map((note, index) => (
            <li
              key={note?.id ?? index}
              className="border-b border-foreground/12 py-4"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="mono-label text-[9px] text-muted-foreground">
                  Note {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mono-label text-[9px] text-muted-foreground">
                  {note?.pageNumber ? `Page ${note.pageNumber}` : "—"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {note?.note}
              </p>
              {note?.series ? (
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  {note.series}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No notes yet"
          description="Add a thought or a page reference above."
        />
      )}
    </div>
  );
}
