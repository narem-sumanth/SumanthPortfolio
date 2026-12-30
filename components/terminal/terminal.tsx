"use client";

import * as React from "react";
import type { ChatSourceOption } from "@/types";
import { Window } from "@/components/ui";
import { complete, parseCommand, type Shell } from "@/lib/terminal";
import { cn } from "@/lib/utils";
import { Transcript } from "./transcript";
import type { useChat } from "./use-chat";

const STARTERS = ["What do you do at Rever?", "How is Vizlyra built?", "What have you run on Kubernetes?"];

const SOURCES: { id: ChatSourceOption; label: string }[] = [
  { id: "portfolio", label: "portfolio" },
  { id: "github", label: "github" },
];

/** The AI chat, as a console program: plain questions go to the model, commands run in the page. */
export function Terminal({
  title,
  shell,
  chat,
  onSubmit,
  promptRef,
  className,
}: {
  title: string;
  shell: Shell;
  chat: ReturnType<typeof useChat>;
  onSubmit: (line: string) => void;
  promptRef: React.RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  const { messages, isStreaming, sources, toggleSource } = chat;
  const [line, setLine] = React.useState("");
  const [recall, setRecall] = React.useState(0);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el && messages.length > 0) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Going from hidden to shown resets the scroll position, so return to the latest line.
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let height = el.clientHeight;
    const observer = new ResizeObserver(() => {
      if (height === 0) el.scrollTop = el.scrollHeight;
      height = el.clientHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const text = line.trim();
    // One answer at a time; the typed line stays put until the current one finishes.
    if (!text || (isStreaming && !parseCommand(text, shell))) return;
    onSubmit(text);
    setLine("");
    setRecall(0);
  }

  /** Up and Down step through earlier lines and Tab completes, as in a shell. */
  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Tab" && !event.shiftKey) {
      const completed = complete(line, shell);
      // With nothing to complete, Tab keeps its normal job of moving focus on.
      if (completed !== line) {
        event.preventDefault();
        setLine(completed);
      }
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const typed = messages.filter((m) => m.role === "user").map((m) => m.content);
    const next = Math.min(typed.length, Math.max(0, recall + (event.key === "ArrowUp" ? 1 : -1)));
    event.preventDefault();
    setRecall(next);
    setLine(next === 0 ? "" : (typed[typed.length - next] ?? ""));
  }

  return (
    <Window
      title={title}
      className={cn("win-terminal", className)}
      scrollRef={scrollRef}
      footer={
        <div className="shrink-0 px-2.5 pb-1.5 sm:px-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-well px-3">
            <label htmlFor="prompt" className="text-key">
              <span aria-hidden="true">C:\&gt;</span>
              <span className="sr-only">Ask a question or type a command</span>
            </label>
            <input
              id="prompt"
              ref={promptRef}
              value={line}
              onChange={(event) => setLine(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={2000}
              autoComplete="off"
              autoCapitalize="none"
              enterKeyHint="send"
              placeholder="ask, or type help"
              className="h-11 min-w-0 flex-1 bg-transparent text-base text-ink caret-key placeholder:text-dim focus-visible:outline-none"
            />
            <button type="submit" disabled={!line.trim()} className="h-11 text-link hover:underline disabled:text-dim disabled:no-underline">
              Run
            </button>
          </form>
          <fieldset className="mt-2 flex flex-wrap gap-x-4 text-sm text-dim">
            <legend className="sr-only">Sources the answers may use</legend>
            <span className="py-1" aria-hidden="true">
              Search
            </span>
            {SOURCES.map((source) => {
              const on = sources.includes(source.id);
              return (
                <button
                  key={source.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleSource(source.id)}
                  className="py-1 hover:text-ink"
                >
                  <span aria-hidden="true">[{on ? "x" : " "}] </span>
                  {source.label}
                </button>
              );
            })}
          </fieldset>
        </div>
      }
    >
      <div className="px-2.5 py-3 sm:px-3">
        <p className="text-dim">
          An AI answers here, from my real work history. It can still get things wrong.
        </p>
        {messages.length === 0 && (
          <ul className="mt-5 space-y-1">
            {STARTERS.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => onSubmit(question)}
                  className="py-1 text-left text-link underline-offset-4 hover:underline"
                >
                  {question}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Transcript messages={messages} busy={isStreaming} onAsk={onSubmit} />
      </div>
    </Window>
  );
}
