import type { WindowId } from "./windows";

/** The data behind a window, as the code listing shows it. */
export interface SourceFile {
  window: WindowId;
  file: string;
  lines: string[];
}

export function toSource(window: WindowId, file: string, data: unknown): SourceFile {
  return { window, file, lines: JSON.stringify(data, null, 2).split("\n") };
}

export type TokenKind = "key" | "string" | "literal" | "plain";

const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null|-?\d+(?:\.\d+)?)\b/g;

/** Splits one line of JSON into coloured pieces. */
export function tokenize(line: string): { kind: TokenKind; text: string }[] {
  const tokens: { kind: TokenKind; text: string }[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (match.index > end) tokens.push({ kind: "plain", text: line.slice(end, match.index) });
    if (match[1]) {
      tokens.push({ kind: match[2] ? "key" : "string", text: match[1] });
      if (match[2]) tokens.push({ kind: "plain", text: match[2] });
    } else {
      tokens.push({ kind: "literal", text: match[0] });
    }
    end = match.index + match[0].length;
  }
  if (end < line.length) tokens.push({ kind: "plain", text: line.slice(end) });
  return tokens;
}
