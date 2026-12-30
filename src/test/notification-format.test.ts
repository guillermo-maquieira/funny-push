import { describe, expect, it } from "vitest";

import { BRANDS } from "@/lib/brands";
import { CARD_FILL, CARD_HEIGHT, buildRows } from "@/lib/draw-notification";
import { EXAMPLES } from "@/lib/examples";
import { shortDateTime, wrapText } from "@/lib/notification-format";

const width = (value: string) => value.length;

describe("notification text", () => {
  it("shows the chosen date and time in each language without shifting time zones", () => {
    expect(shortDateTime("2026-12-30", "23:50", "en")).toBe("Dec 30, 11:50 PM");
    expect(shortDateTime("2026-12-30", "23:50", "es")).toBe("30 dic, 23:50");
  });

  it("keeps the whole message when it fits and trims it when it does not", () => {
    expect(wrapText("bring a carrot", 8, 3, width)).toEqual(["bring a", "carrot"]);
    expect(wrapText("one two three four", 5, 2, width)).toEqual(["one", "two…"]);
    expect(wrapText("aaaaaaaa", 4, 3, width)).toEqual(["aaaa", "aaaa"]);
  });

  it("draws every notification on a card of the same size", () => {
    const measure = (value: string) => value.length;
    expect(CARD_HEIGHT).toBe(106);
    expect(CARD_FILL).toBe("#ffffff");
    expect(buildRows("Hi", "One line.", measure).length).toBeLessThanOrEqual(3);
    expect(buildRows("a ".repeat(200), "b ".repeat(400), measure).length).toBe(3);
  });

  it("includes the requested companies and a logo for every example", () => {
    const used = EXAMPLES.map((example) => example.brandId);
    expect(used).toEqual(
      expect.arrayContaining([
        "netflix",
        "uber",
        "cabify",
        "vodafone",
        "trenes-argentinos",
        "banco-galicia",
      ]),
    );
    for (const id of used) expect(BRANDS.some((brand) => brand.id === id)).toBe(true);
  });
});
