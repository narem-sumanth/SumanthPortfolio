"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import type { SocialLink } from "@/types";
import { Terminal } from "@/components/terminal/terminal";
import { useChat } from "@/components/terminal/use-chat";
import { Window } from "@/components/ui";
import { Listing } from "@/components/windows/listing";
import { track } from "@/lib/analytics";
import type { SourceFile } from "@/lib/source";
import { parseCommand, programName, type Openable } from "@/lib/terminal";
import { cn } from "@/lib/utils";
import { WINDOWS, type WindowId } from "@/lib/windows";
import { BootScreen } from "./boot-screen";
import { MenuBar } from "./menu-bar";
import { StatusBar } from "./status-bar";
import { useRoute } from "./use-route";
import { WorkspaceContext } from "./workspace-context";

const WIDE = "(min-width: 64rem)";

/**
 * The whole page: one screen holding a document window and the terminal.
 * Window contents arrive as server-rendered elements; this only decides
 * which one is showing. Below `lg` the terminal takes a turn as a window.
 */
export function Workspace({
  name,
  socials,
  openables,
  sources,
  resume,
  documents,
}: {
  name: string;
  socials: SocialLink[];
  openables: Openable[];
  sources: SourceFile[];
  resume?: string;
  documents: Record<WindowId, React.ReactNode>;
}) {
  const route = useRoute();
  const chat = useChat();
  const { setTheme } = useTheme();
  const { sendMessage, print, clearChat } = chat;
  const [building, setBuilding] = React.useState(true);
  const [zoomed, setZoomed] = React.useState(false);
  const promptRef = React.useRef<HTMLInputElement>(null);
  const documentRef = React.useRef<HTMLDivElement>(null);

  // The terminal sits beside a document, so remember which one while #ask is the route.
  const [current, setCurrent] = React.useState<WindowId>("readme");
  if (route.view !== "ask" && route.view !== current) setCurrent(route.view);
  const asking = route.view === "ask";

  const program = programName(name);
  const shell = React.useMemo(() => ({ openables, sources, resume }), [openables, sources, resume]);
  const currentSource = sources.find((source) => source.window === current);
  const showingSource = route.line !== undefined && currentSource !== undefined;

  const finishBuild = React.useCallback(() => setBuilding(false), []);
  const build = React.useCallback(() => {
    delete document.documentElement.dataset.built;
    setBuilding(true);
  }, []);
  const toggleSource = React.useCallback(() => {
    if (currentSource) window.location.hash = showingSource ? current : `${current}:1`;
  }, [current, currentSource, showingSource]);

  const showTerminal = React.useCallback(() => {
    track("ai_panel_opened");
    setZoomed(false);
    if (!window.matchMedia(WIDE).matches) window.location.hash = "ask";
    // Wait for the terminal to be displayed: a hidden input can't take focus.
    requestAnimationFrame(() => requestAnimationFrame(() => promptRef.current?.focus()));
  }, []);

  const ask = React.useCallback(
    (question: string) => {
      showTerminal();
      sendMessage(question);
    },
    [showTerminal, sendMessage],
  );

  function submit(line: string) {
    const command = parseCommand(line, shell);
    if (!command) return sendMessage(line);
    if (command.type === "clear") return clearChat();
    if (command.type === "make") {
      const total = sources.reduce((sum, source) => sum + source.lines.length, 0);
      print(line, `Built ${program}: ${sources.length} files, ${total} lines.`);
      return build();
    }
    if (command.type === "resume") {
      window.open(command.href, "_blank", "noopener");
      return print(line, `Opened [my résumé](${command.href}) in a new tab.`);
    }
    if (command.type === "history") {
      const typed = chat.messages.filter((m) => m.role === "user").map((m) => `1. ${m.content}`);
      return print(line, typed.join("\n") || "Nothing yet.");
    }
    if (command.type === "print") return print(line, command.output);
    if (command.type === "theme") {
      setTheme(command.id);
      return print(line, `Colours set to \`${command.id}\`.`);
    }
    print(line, `Opened [${command.target.name}](${command.target.hash}).`);
    window.location.hash = command.target.hash;
  }

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        showTerminal();
        return;
      }
      if (!event.altKey || event.metaKey || event.ctrlKey) return;
      // event.code, because Option+number types a symbol on a Mac.
      const digit = /^Digit([1-9])$/.exec(event.code)?.[1];
      const target = digit ? WINDOWS[Number(digit) - 1] : undefined;
      if (target) {
        event.preventDefault();
        window.location.hash = target.id;
      } else if (event.code === "KeyZ") {
        event.preventDefault();
        setZoomed((value) => !value);
      } else if (event.code === "KeyS") {
        event.preventDefault();
        toggleSource();
      } else if (event.code === "F9") {
        event.preventDefault();
        build();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showTerminal, toggleSource, build]);

  // Every window opens from the top. A layout effect, so that a listing can then scroll to its line.
  React.useLayoutEffect(() => {
    const scroller = documentRef.current?.querySelector("[data-current] [data-scroller]");
    if (scroller) scroller.scrollTop = 0;
  }, [route.view, route.item, showingSource]);

  // Move keyboard focus with the window, unless the visitor is typing in the terminal.
  const shown = React.useRef(current);
  React.useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    if (document.activeElement !== promptRef.current) {
      documentRef.current?.querySelector<HTMLElement>("[data-current]")?.focus({ preventScroll: true });
    }
  }, [current]);

  const context = React.useMemo(
    () => ({ building, project: route.view === "projects" ? route.item : undefined, ask }),
    [building, route, ask],
  );

  return (
    <WorkspaceContext.Provider value={context}>
      <div className="workspace desk flex h-dvh flex-col">
        <MenuBar name={name} current={asking ? undefined : current} />

        <main
          className={cn(
            "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-4 p-2 sm:p-4",
            !zoomed && "lg:grid-cols-[minmax(0,1fr)_minmax(22rem,34%)]",
          )}
        >
          <div ref={documentRef} className={cn("min-h-0 min-w-0 lg:block", asking && "hidden")}>
            {WINDOWS.map((item, index) => {
              const next = WINDOWS[index + 1];
              const isCurrent = item.id === current;
              const source = sources.find((s) => s.window === item.id);
              const listing = isCurrent && showingSource ? source : undefined;
              return (
                <Window
                  key={item.id}
                  title={listing ? listing.file.toUpperCase() : item.title}
                  tabIndex={-1}
                  data-current={isCurrent || undefined}
                  className={cn("win-doc h-full outline-none", isCurrent ? "flex animate-draw" : "hidden")}
                  corner={
                    <span className="flex gap-2">
                      {source && (
                        <button
                          type="button"
                          onClick={toggleSource}
                          className="text-link hover:underline max-[359px]:hidden"
                        >
                          {listing ? "[page]" : "[code]"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setZoomed((value) => !value)}
                        className="hidden text-link hover:underline lg:inline"
                      >
                        {zoomed ? "[unzoom]" : "[zoom]"}
                      </button>
                      <span aria-hidden="true">{index + 1}</span>
                    </span>
                  }
                >
                  {listing && <Listing source={listing} line={route.line ?? 1} />}
                  <div className={cn("px-3 pb-8 pt-3 sm:px-8 sm:pt-6", listing && "hidden")}>
                    {/* Server-rendered elements arrive without a key, so they can't sit directly among siblings. */}
                    <React.Fragment>{documents[item.id]}</React.Fragment>
                    {next && (
                      <p className="mt-14">
                        <a href={`#${next.id}`} className="text-link underline underline-offset-4 hover:text-key">
                          Next: {next.label}
                        </a>
                      </p>
                    )}
                  </div>
                </Window>
              );
            })}
          </div>

          <Terminal
            title={program}
            shell={shell}
            chat={chat}
            onSubmit={submit}
            promptRef={promptRef}
            className={cn(asking ? "flex" : "hidden", zoomed ? "lg:hidden" : "lg:flex")}
          />
        </main>

        <StatusBar
          current={asking ? undefined : current}
          socials={socials}
          asking={asking}
          lastDocument={current}
          onSource={currentSource && toggleSource}
          onBuild={build}
          onAsk={showTerminal}
          onZoom={() => setZoomed((value) => !value)}
        />
      </div>
      {building && <BootScreen program={program} sources={sources} onDone={finishBuild} />}
      <noscript>
        <style>{`.boot,.pixel-cover{display:none}.workspace{height:auto}.win-doc{display:flex!important;height:auto;margin-bottom:1rem}.win-terminal{display:none!important}.project-detail{display:block!important}`}</style>
      </noscript>
    </WorkspaceContext.Provider>
  );
}
