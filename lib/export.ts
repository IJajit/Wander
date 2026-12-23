import type { SavedEntry } from "./types";

const CATEGORY_LABELS: Record<string, string> = {
  history: "History",
  food: "Local Food",
  art: "Art & Design",
  museums: "Museums",
  parks: "Parks & Gardens",
  aperitivo: "Aperitivo",
  hidden: "Hidden Corners",
};

export function formatJournalMarkdown(
  entries: SavedEntry[],
  city = "Milan"
): string {
  const date = new Date().toISOString().slice(0, 10);
  const lines: string[] = [
    `# Wander Notes — ${city}`,
    `_Exported ${date} · ${entries.length} ${entries.length === 1 ? "place" : "places"}_`,
    "",
  ];

  if (entries.length === 0) {
    lines.push("No saved places yet. Tap any pin on the map to add your first stop.");
    return lines.join("\n");
  }

  for (let i = 0; i < entries.length; i++) {
    const { place, note, day } = entries[i];
    const cat = CATEGORY_LABELS[place.category] ?? place.category;
    const dayTag = day ? ` · Day ${day}` : "";
    lines.push(`## ${i + 1}. ${place.name}`);
    lines.push(`**${cat}** · ${place.neighborhood}${dayTag}`);
    if (place.address) lines.push(`Address: ${place.address}`);
    if (place.hours) lines.push(`Hours: ${place.hours}`);
    lines.push(`Map: https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=17/${place.lat}/${place.lng}`);
    lines.push("");
    if (place.shortBrief) lines.push(place.shortBrief);
    if (place.culturalNote) {
      lines.push("");
      lines.push(`> Local note: ${place.culturalNote}`);
    }
    if (note.trim()) {
      lines.push("");
      lines.push(`**My note:** ${note.trim()}`);
    }
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}