import type { AiWindow } from './types'

/** The ring beside the 2x2 list only repeats the first row, so several windows take its room unless the tile asked for a ring or gauge. */
export const quotaFigure = (chart: string, count: number): boolean => chart !== 'auto' || count < 2

/** "Gemini · 5 hours" -> "Gemini 5h". Only a "<number> <unit>" part is a window length; any other name stays. */
export function compactLabel(w: AiWindow): string {
  const min = w.windowMinutes
  if (!min) return w.label
  // rounded like windowLabel (src/ai/types.ts), which wrote the long name. Unit symbols, not translated words:
  // "Claude/GPT 7 ngày" does not fit a 172px card
  const span = min < 60 ? min + 'm' : min < 2880 ? Math.round(min / 60) + 'h' : Math.round(min / 1440) + 'd'
  return w.label.split(' · ').map((s) => (/^\d+ \S+$/.test(s) ? span : s)).join(' ')
}
