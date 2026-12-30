export type Language = "en" | "es";

const LOCALES: Record<Language, string> = { en: "en-US", es: "es-ES" };

/** `date` is YYYY-MM-DD and `time` HH:mm, exactly as the form fields hold them. */
function toDate(date: string, time: string): Date | null {
  const parsed = new Date(`${date}T${time}:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function format(value: Date, language: Language, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALES[language], { ...options, timeZone: "UTC" })
    .format(value)
    .replace(/\u202f/g, " ");
}

/** Time on a notification: 9:41 PM in English, 21:41 in Spanish. */
export function shortTime(date: string, time: string, language: Language): string {
  const value = toDate(date, time);
  return value ? format(value, language, { hour: "numeric", minute: "2-digit" }) : "";
}

/** The big lock-screen clock, which never shows AM or PM. */
export function clockTime(date: string, time: string, language: Language): string {
  return shortTime(date, time, language).replace(/\s?[AP]M$/, "");
}

export function longDate(date: string, time: string, language: Language): string {
  const value = toDate(date, time);
  return value ? format(value, language, { weekday: "long", month: "long", day: "numeric" }) : "";
}

export function shortDateTime(date: string, time: string, language: Language): string {
  const value = toDate(date, time);
  if (!value) return "";
  const day = format(value, language, { month: "short", day: "numeric" });
  return `${day}, ${shortTime(date, time, language)}`;
}

/** Breaks text into lines that fit, ending with an ellipsis when it runs past `maxLines`. */
export function wrapText(
  text: string,
  maxWidth: number,
  maxLines: number,
  measure: (value: string) => number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.trim().split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const char of word) {
        if (line && measure(line + char) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  const last = Array.from(kept[maxLines - 1] ?? "");
  while (last.length > 0 && measure(`${last.join("").trimEnd()}…`) > maxWidth) last.pop();
  kept[maxLines - 1] = `${last.join("").trimEnd()}…`;
  return kept;
}
