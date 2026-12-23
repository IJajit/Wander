import test from "node:test";
import assert from "node:assert/strict";
import { formatJournalMarkdown } from "../lib/export.ts";

test("formatJournalMarkdown formats empty journal", () => {
  const md = formatJournalMarkdown([], "Milan");
  assert.match(md, /# Wander Notes — Milan/);
  assert.match(md, /No saved places yet/);
});

test("formatJournalMarkdown formats saved place with note and OSM link", () => {
  const md = formatJournalMarkdown(
    [
      {
        place: {
          id: "duomo",
          name: "Duomo di Milano",
          category: "history",
          neighborhood: "Centro Storico",
          lat: 45.4642,
          lng: 9.19,
          shortBrief: "Gothic cathedral in pink Candoglia marble.",
          history: "Begun in 1386.",
          culturalNote: "Walk the rooftops early.",
          source: "curated",
        },
        note: "Go before 9am for quiet light.",
        savedAt: "2026-12-23T20:00:00.000Z",
      },
    ],
    "Milan"
  );
  assert.match(md, /## 1\. Duomo di Milano/);
  assert.match(md, /\*\*History\*\* · Centro Storico/);
  assert.match(md, /My note:\*\* Go before 9am for quiet light\./);
  assert.match(md, /openstreetmap\.org/);
});
