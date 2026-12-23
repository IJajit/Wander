"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { formatJournalMarkdown } from "@/lib/export";
import { CATEGORY_META, type Place, type SavedEntry } from "@/lib/types";

interface JournalDrawerProps {
  open: boolean;
  entries: SavedEntry[];
  onClose: () => void;
  onSelectPlace: (place: Place) => void;
  onRemove: (placeId: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

export function JournalDrawer({
  open,
  entries,
  onClose,
  onSelectPlace,
  onRemove,
  onMove,
}: JournalDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const markdown = formatJournalMarkdown(entries, "Milan");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const area = document.createElement("textarea");
      area.value = markdown;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleDownload() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wander-milan-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Wander Notes — Milan",
          text: markdown,
        });
        return;
      } catch {
        // User cancelled share sheet
      }
    }
    await handleCopy();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1F1C18]/30 backdrop-blur-[2px]">
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E7E0D6] bg-[#FAF7F2] shadow-2xl"
        role="dialog"
        aria-label="Your Milan Journal"
      >
        <div className="flex items-center justify-between border-b border-[#E7E0D6] px-5 py-4">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#1F1C18]">
              Field Journal
            </h2>
            <p className="text-xs text-[#6B645B]">
              {entries.length} saved {entries.length === 1 ? "place" : "places"} · Stored locally in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="rounded-full border border-[#E7E0D6] bg-white p-2 text-[#6B645B] hover:text-[#1F1C18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Export to Notes bar */}
        <div className="border-b border-[#E7E0D6] bg-[#F4EEE4] px-5 py-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B645B]">
            Export to Notes (Apple Notes, Notion, Keep, Obsidian)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={entries.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F1C18] px-2.5 py-2 text-xs font-medium text-white transition hover:bg-[#3A342C] disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={entries.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D6CCC0] bg-white px-2.5 py-2 text-xs font-medium text-[#1F1C18] transition hover:border-[#B85032] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> .md File
            </button>
            <button
              type="button"
              onClick={handleShare}
              disabled={entries.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#B85032] px-2.5 py-2 text-xs font-medium text-white transition hover:bg-[#9D4126] disabled:opacity-40"
            >
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div className="thin-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6CCC0] bg-white/70 px-5 py-10 text-center">
              <p className="font-editorial text-lg text-[#1F1C18]">
                Your Milan notebook is empty
              </p>
              <p className="mt-1 text-xs text-[#6B645B]">
                Tap any pin on the map — or hit Wander — to save restaurants,
                history stops, and personal notes.
              </p>
            </div>
          ) : (
            entries.map((entry, idx) => {
              const meta = CATEGORY_META[entry.place.category];
              return (
                <div
                  key={entry.place.id}
                  className="rounded-2xl border border-[#E7E0D6] bg-white p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlace(entry.place);
                        onClose();
                      }}
                      className="min-w-0 text-left"
                    >
                      <div className="mb-1 flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[#9C9489]">
                          {idx + 1}.
                        </span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{ color: meta.color, backgroundColor: meta.bg }}
                        >
                          {meta.label}
                        </span>
                        <span className="truncate text-[11px] text-[#6B645B]">
                          {entry.place.neighborhood}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg font-medium leading-snug text-[#1F1C18] hover:text-[#B85032]">
                        {entry.place.name}
                      </h3>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="rounded-lg p-1 text-[#6B645B] hover:bg-[#FAF7F2] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMove(idx, 1)}
                        disabled={idx === entries.length - 1}
                        aria-label="Move down"
                        className="rounded-lg p-1 text-[#6B645B] hover:bg-[#FAF7F2] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(entry.place.id)}
                        aria-label={`Remove ${entry.place.name}`}
                        className="rounded-lg p-1 text-[#6B645B] hover:bg-[#FBECE7] hover:text-[#B85032]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {entry.note.trim() && (
                    <p className="mt-2 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs italic text-[#4A443C]">
                      “{entry.note.trim()}”
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
