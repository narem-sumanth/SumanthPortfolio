"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ContactForm } from "@/components/windows/contact-form";
import { formatMonth } from "@/lib/format";
import type { ChatMessage } from "./use-chat";

const MARKDOWN: Components = {
  a: ({ href = "", children }) =>
    href.startsWith("#") ? (
      <a href={href}>{children}</a>
    ) : (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    ),
};

/** The server's own progress messages, printed one per line like a build log. */
function Progress({ steps = [] }: { steps?: string[] }) {
  return (
    <div className="text-dim">
      {steps.map((step, index) => (
        <p key={`${index}-${step}`}>{step}</p>
      ))}
      <span className="inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] animate-caret bg-key" aria-hidden="true" />
    </div>
  );
}

function Answer({ message }: { message: ChatMessage }) {
  if (message.errored) return <p className="text-alert">{message.content}</p>;

  return (
    <>
      <div className="answer break-words">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN}>
          {message.content}
        </ReactMarkdown>
      </div>

      {message.widget?.type === "experience_timeline" && (
        <ul className="tree mt-4">
          {message.widget.entries.map((entry) => (
            <li key={entry.id}>
              <a href="#work" className="text-link underline-offset-4 hover:underline">
                {entry.company}
              </a>
              <br />
              {entry.title}
              <br />
              <span className="text-dim">
                {formatMonth(entry.startDate)} to {entry.endDate ? formatMonth(entry.endDate) : "now"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {message.actions?.some((action) => action.type === "show_contact_form") && <ContactForm className="mb-6 mr-3 mt-4" />}

      {message.sources && message.sources.length > 0 && (
        <p className="mt-4 text-sm text-dim">
          Read from:{" "}
          {message.sources.map((source, index) => (
            <span key={source.id}>
              {index > 0 && ", "}
              {source.url ? (
                <a href={source.url} target="_blank" rel="noreferrer noopener" className="underline underline-offset-4 hover:text-ink">
                  {source.label}
                </a>
              ) : (
                source.label
              )}
            </span>
          ))}
        </p>
      )}
      {message.ms !== undefined && <p className="mt-2 text-sm text-dim">Finished in {(message.ms / 1000).toFixed(1)}s</p>}
    </>
  );
}

export function Transcript({
  messages,
  busy,
  onAsk,
}: {
  messages: ChatMessage[];
  busy: boolean;
  onAsk: (question: string) => void;
}) {
  const followUps = busy ? [] : (messages.at(-1)?.suggestions ?? []);

  return (
    <div role="log" aria-label="Conversation" aria-busy={busy}>
      {messages.map((message) =>
        message.role === "user" ? (
          <p key={message.id} className="mt-6 break-words text-key">
            <span aria-hidden="true">C:\&gt;</span>
            {message.content}
          </p>
        ) : (
          <div key={message.id} className="mt-2">
            {message.streaming && !message.content ? <Progress steps={message.steps} /> : <Answer message={message} />}
          </div>
        ),
      )}
      {followUps.length > 0 && (
        <ul className="mt-4 space-y-1">
          {followUps.map((question) => (
            <li key={question}>
              <button
                type="button"
                onClick={() => onAsk(question)}
                className="py-1 text-left text-link underline-offset-4 hover:underline"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
