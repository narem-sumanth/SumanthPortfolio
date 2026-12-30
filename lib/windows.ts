/** The document windows, in menu order. The position is also the Alt+number shortcut. */
export const WINDOWS = [
  { id: "readme", label: "Readme", title: "README.MD" },
  { id: "work", label: "Work", title: "WORK.LOG" },
  { id: "projects", label: "Projects", title: "PROJECTS" },
  { id: "stack", label: "Stack", title: "STACK.XRF" },
  { id: "education", label: "Education", title: "EDUCATION.TXT" },
  { id: "contact", label: "Contact", title: "CONTACT" },
] as const;

export type WindowId = (typeof WINDOWS)[number]["id"];

/** "ask" is the terminal: docked on wide screens, a window of its own on narrow ones. */
export type View = WindowId | "ask";

export interface Route {
  view: View;
  /** The part after the slash, e.g. "vizlyra" in #projects/vizlyra. */
  item?: string;
  /** Set when the window shows its source code, e.g. 12 in #work:12. */
  line?: number;
}

/** Section anchors used by earlier versions of the site, so shared links still land. */
const ALIASES: Record<string, View> = { about: "readme", experience: "work", skills: "stack" };

export function parseHash(hash: string): Route {
  const [path = "", line] = hash.replace(/^#/, "").split(":");
  const [name = "", item] = path.split("/");
  const view = ALIASES[name] ?? name;
  if (view === "ask") return { view };
  const match = WINDOWS.find((w) => w.id === view);
  if (!match) return { view: "readme" };
  return { view: match.id, item: item || undefined, line: line ? Math.max(1, parseInt(line, 10) || 1) : undefined };
}

export function projectSlug(id: string): string {
  return id.replace(/^proj-/, "");
}
