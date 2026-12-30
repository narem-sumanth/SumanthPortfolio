import type { SourceFile } from "./source";
import { THEMES } from "./themes";

/** Something `open` can show: a window, or one project inside the projects window. */
export interface Openable {
  name: string;
  hash: string;
}

/** What the commands can see. */
export interface Shell {
  openables: Openable[];
  sources: SourceFile[];
  /** Path of the résumé PDF, when there is one. */
  resume?: string;
}

export type Command =
  | { type: "open"; target: Openable }
  | { type: "theme"; id: string }
  | { type: "clear" }
  | { type: "make" }
  | { type: "resume"; href: string }
  | { type: "history" }
  | { type: "print"; output: string };

/** The panel is the program the page "builds" on load, so it is named after its owner. */
export function programName(ownerName: string): string {
  return `${(ownerName.split(" ")[0] ?? "main").toUpperCase()}.EXE`;
}

const COMMANDS = ["help", "ls", "open", "source", "grep", "make", "resume", "theme", "history", "clear"];
const THEME_NAMES = THEMES.map((theme) => `\`${theme.id}\``).join(", ");
const MAX_MATCHES = 10;

const HELP = [
  "Ask anything in plain words, or use a command:",
  "",
  "- `ls` lists everything you can open",
  "- `open work` opens it",
  "- `source work` shows the code behind it",
  "- `grep docker` searches all the code",
  "- `resume` opens my résumé",
  "- `make` compiles everything again",
  "- `theme night` changes the colours",
  "- `history` lists what you typed",
  "- `clear` empties this window",
  "",
  "Tab completes a name. Up and Down bring back earlier lines.",
].join("\n");

function grep(term: string, sources: SourceFile[]): string {
  const needle = term.toLowerCase();
  const matches = sources.flatMap((source) =>
    source.lines.flatMap((text, index) =>
      text.toLowerCase().includes(needle) ? [{ source, line: index + 1, text: text.trim() }] : [],
    ),
  );
  if (matches.length === 0) return "No matches.";
  const shown = matches.slice(0, MAX_MATCHES).map(({ source, line, text }) => {
    // Keep the match in view when the line is a long sentence.
    const start = Math.max(0, text.toLowerCase().indexOf(needle) - 24);
    const excerpt = `${start > 0 ? "…" : ""}${text.slice(start, start + 64)}`.replaceAll("`", "'");
    return `- [${source.file}:${line}](#${source.window}:${line}) \`${excerpt}\``;
  });
  const rest = matches.length - shown.length;
  return [...shown, ...(rest > 0 ? ["", `${rest} more not shown.`] : [])].join("\n");
}

/**
 * Reads a line as a command, or returns null when it should go to the AI.
 * Matches whole lines only, so "open source work?" stays a question.
 */
export function parseCommand(line: string, { openables, sources, resume }: Shell): Command | null {
  const words = line.trim().toLowerCase().split(/\s+/);
  const [name = "", arg] = words;
  if (name === "grep") {
    const term = line.trim().slice(4).trim();
    return { type: "print", output: term ? grep(term, sources) : "Add a word to search for, like `grep docker`." };
  }
  if (words.length > 2) return null;

  if (arg === undefined) {
    if (name === "help" || name === "?") return { type: "print", output: HELP };
    if (name === "clear" || name === "cls") return { type: "clear" };
    if (name === "make") return { type: "make" };
    if ((name === "resume" || name === "résumé" || name === "cv") && resume) return { type: "resume", href: resume };
    if (name === "history") return { type: "history" };
    if (name === "ls" || name === "dir") {
      return { type: "print", output: openables.map((o) => `- [${o.name}](${o.hash})`).join("\n") };
    }
    if (name === "theme") return { type: "print", output: `Colour schemes: ${THEME_NAMES}` };
    const target = openables.find((o) => o.name === name);
    return target ? { type: "open", target } : null;
  }

  if (name === "theme") {
    const theme = THEMES.find((t) => t.id === arg);
    return theme
      ? { type: "theme", id: theme.id }
      : { type: "print", output: `No scheme by that name. Try ${THEME_NAMES}.` };
  }
  if (name === "source") {
    const source = sources.find((s) => s.window === arg || s.file === arg);
    return source
      ? { type: "open", target: { name: source.file, hash: `#${source.window}:1` } }
      : { type: "print", output: `No code by that name. Try ${sources.map((s) => `\`${s.window}\``).join(", ")}.` };
  }
  if (name === "open" || name === "cat" || name === "cd") {
    const target = openables.find((o) => o.name === arg);
    return target ? { type: "open", target } : { type: "print", output: "Nothing by that name. Type `ls` to see what's here." };
  }
  return null;
}

/** Tab completion: finishes the last word when exactly one name fits. */
export function complete(line: string, { openables, sources }: Shell): string {
  const split = line.lastIndexOf(" ") + 1;
  const command = line.slice(0, split).trim().toLowerCase();
  const word = line.slice(split).toLowerCase();
  if (!word) return line;
  const names =
    command === ""
      ? [...COMMANDS, ...openables.map((o) => o.name)]
      : command === "theme"
        ? THEMES.map((t) => t.id)
        : command === "source"
          ? sources.map((s) => s.window)
          : command === "open"
            ? openables.map((o) => o.name)
            : [];
  const matches = names.filter((name) => name.startsWith(word));
  return matches.length === 1 ? `${line.slice(0, split)}${matches[0]}${command === "" ? " " : ""}` : line;
}
