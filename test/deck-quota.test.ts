import { describe, expect, test } from "bun:test";
import { compactLabel, quotaFigure, resetRows } from "../web/deck/src/ai-logic";
import { setLang } from "../web/deck/src/i18n";

const label = (label: string, windowMinutes?: number) => compactLabel({ id: "w", label, usedPercent: 0, windowMinutes });

// On a 2x2 quota card the rows read "Gemi…", "Gemi…": nobody could tell the 5-hour window from the 7-day one.
describe("2x2 quota card", () => {
  test("a window's length is shortened so rows stay apart", () => {
    expect(label("Gemini · 5 hours", 300)).toBe("Gemini 5h");
    expect(label("Claude/GPT · 7 days", 10080)).toBe("Claude/GPT 7d");
    expect(label("30 days", 43200)).toBe("30d");
    expect(label("7 days · Opus", 10080)).toBe("7d Opus");
    expect(label("45 min", 45)).toBe("45m");
    expect(label("Gemini · 5 giờ", 300)).toBe("Gemini 5h"); // the agent translates the label in its own language
  });

  // Codex and Grok report the length they measured; the agent rounds it for the name, and so must the short form
  test("a length that is not round reads as the full name does", () => {
    expect(label("5 hours", 299)).toBe("5h");
    expect(label("7 days", 10079)).toBe("7d");
    expect(label("24 hours", 1440)).toBe("24h");
    expect(label("31 days", 44640)).toBe("31d");
  });

  // "Claude/GPT 7 ngày" does not fit a 172px card: both Claude/GPT rows read "Claude/GPT …"
  test("the short form is the same in every deck language", () => {
    try {
      setLang("vi");
      expect(label("Claude/GPT · 7 ngày", 10080)).toBe("Claude/GPT 7d");
      setLang("zh");
      expect(label("Claude/GPT · 5 小时", 300)).toBe("Claude/GPT 5h");
    } finally {
      setLang("en");
    }
  });

  test("a name that is not a window length is left alone", () => {
    expect(label("Weekly credits")).toBe("Weekly credits");
    expect(label("Weekly", 10080)).toBe("Weekly");
    expect(label("3rd-party 5 hours", 300)).toBe("3rd-party 5 hours");
  });

  test("the ring gives its room to the list once there are several windows", () => {
    expect(quotaFigure("auto", 1)).toBe(true);
    expect(quotaFigure("auto", 3)).toBe(false);
    expect(quotaFigure("rings", 3)).toBe(true); // a chart the user picked stays
    expect(quotaFigure("gauge", 3)).toBe(true);
  });

  // adding Fable made three rows, and every "resets in" on the Claude card went away
  test("rows keep their reset line while there is room, the first rows first", () => {
    expect(resetRows(104, 2)).toBe(2); // 172px card
    expect(resetRows(104, 3)).toBe(1); // a third window must not take the 5-hour reset away
    expect(resetRows(118, 3)).toBe(2); // 186px card: the 5-hour and 7-day resets stay
    expect(resetRows(118, 4)).toBe(0);
    expect(resetRows(104, 4)).toBe(0);
  });
});
