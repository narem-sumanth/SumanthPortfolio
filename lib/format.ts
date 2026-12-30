const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatMonth(yyyyMm: string): string {
  const [year = "", month] = yyyyMm.split("-");
  const monthName = MONTHS[Number(month) - 1];
  return monthName ? `${monthName} ${year}` : year;
}

/** Splits prose into its sentences. Only a stop followed by a space ends one, so "Next.js" stays whole. */
export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter(Boolean);
}
