"use client";

import * as React from "react";
import { apiClient } from "@/lib/api-client";
import type { ChatAction, ChatSourceOption, ChatStreamEvent, ChatWidget, SourceReference } from "@/types";
import { track } from "@/lib/analytics";
import { clearChatHistory, loadChatHistory, saveChatHistory } from "@/lib/chat-storage";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceReference[];
  actions?: ChatAction[];
  suggestions?: string[];
  widget?: ChatWidget;
  /** The pipeline steps the server reported while producing this message. */
  steps?: string[];
  /** Typed command or its output: shown in the terminal, never sent to the AI. */
  local?: boolean;
  /** How long the answer took, in milliseconds. */
  ms?: number;
  streaming?: boolean;
  errored?: boolean;
}

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

const DEFAULT_SOURCES: ChatSourceOption[] = ["portfolio", "github"];

export function useChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [isRestoring, setIsRestoring] = React.useState(true);
  const [sources, setSources] = React.useState<ChatSourceOption[]>(DEFAULT_SOURCES);
  const abortRef = React.useRef<(() => void) | null>(null);
  const hasStartedRef = React.useRef(false);

  const toggleSource = React.useCallback((id: ChatSourceOption) => {
    setSources((prev) => {
      if (!prev.includes(id)) return [...prev, id];
      // At least one source must always stay selected.
      if (prev.length === 1) return prev;
      return prev.filter((s) => s !== id);
    });
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    loadChatHistory<ChatMessage[]>().then((stored) => {
      if (cancelled) return;
      if (stored && stored.length > 0) {
        // A question can be asked before the stored conversation has loaded; keep both.
        setMessages((prev) => [...stored, ...prev]);
        hasStartedRef.current = true;
      }
      setIsRestoring(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (isRestoring || isStreaming || messages.length === 0) return;
    saveChatHistory(messages);
  }, [messages, isStreaming, isRestoring]);

  const sendMessage = React.useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || isStreaming) return;

      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        track("chat_started");
      }
      track("question_submitted", { length: text.length });

      // Bounded to a recent window: the backend only uses the last 6 turns.
      const history = messages
        .filter((m) => !m.local)
        .slice(-12)
       .map((m) => ({ role: m.role, content: m.content }));
      const userMessage: ChatMessage = { id: uid(), role: "user", content: text };
      const assistantId = uid();

      setMessages((prev) => [...prev, userMessage, { id: assistantId, role: "assistant", content: "", streaming: true }]);
      setIsStreaming(true);
      const startedAt = performance.now();

      abortRef.current = apiClient.streamChat({ message: text, history, sources }, (event: ChatStreamEvent) => {
        if (event.type === "status") {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, steps: [...(m.steps ?? []), event.label] } : m)),
          );
        } else if (event.type === "token") {
          setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + event.value } : m)));
        } else if (event.type === "done") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: event.data.answer,
                    sources: event.data.sources,
                    actions: event.data.actions,
                    suggestions: event.data.suggestions,
                    widget: event.data.widget,
                    streaming: false,
                    ms: performance.now() - startedAt,
                  }
                : m,
            ),
          );
          setIsStreaming(false);
        } else if (event.type === "error") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: event.message, streaming: false, errored: true }
                : m,
            ),
          );
          setIsStreaming(false);
        }
      });
    },
    [messages, isStreaming, sources],
  );

  const print = React.useCallback((command: string, output: string) => {
    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", content: command, local: true },
      { id: uid(), role: "assistant", content: output, local: true },
    ]);
  }, []);

  const clearChat = React.useCallback(() => {
    abortRef.current?.();
    setMessages([]);
    setIsStreaming(false);
    hasStartedRef.current = false;
    clearChatHistory();
  }, []);

  React.useEffect(() => () => abortRef.current?.(), []);

  return { messages, isStreaming, sources, toggleSource, sendMessage, print, clearChat };
}
