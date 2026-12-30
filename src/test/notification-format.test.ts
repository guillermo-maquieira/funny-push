import { describe, expect, it } from "vitest";

import { BRANDS } from "@/lib/brands";
import { EXAMPLES } from "@/lib/examples";
import { clockTime, longDate, shortTime, wrapText } from "@/lib/notification-format";

const width = (value: string) => value.length;

describe("notification text", () => {
  it("shows the chosen date and time without shifting time zones", () => {
    expect(longDate("2026-12-30", "23:50", "en")).toBe("Wednesday, December 30");
    expect(shortTime("2026-12-30", "23:50", "en")).toBe("11:50 PM");
    expect(clockTime("2026-12-30", "23:50", "en")).toBe("11:50");
    expect(clockTime("2026-12-30", "23:50", "es")).toBe("23:50");
  });

  it("keeps the whole message when it fits and trims it when it does not", () => {
    expect(wrapText("bring a carrot", 8, 3, width)).toEqual(["bring a", "carrot"]);
    expect(wrapText("one two three four", 5, 2, width)).toEqual(["one", "two…"]);
    expect(wrapText("aaaaaaaa", 4, 3, width)).toEqual(["aaaa", "aaaa"]);
  });

  it("includes the requested companies and a logo for every example", () => {
    const used = EXAMPLES.map((example) => example.brandId);
    expect(used).toEqual(expect.arrayContaining(["netflix", "uber", "cabify", "vodafone"]));
    for (const id of used) expect(BRANDS.some((brand) => brand.id === id)).toBe(true);
  });
});
