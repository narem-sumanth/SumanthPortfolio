"use client";

import * as React from "react";
import { tokenize, type SourceFile, type TokenKind } from "@/lib/source";
import { cn } from "@/lib/utils";

const COLOUR: Record<TokenKind, string> = {
  key: "text-key",
  string: "text-link",
  literal: "text-alert",
  plain: "text-dim",
};

/** A window's data as code: numbered, coloured, with the linked line highlighted. */
export function Listing({ source, line }: { source: SourceFile; line: number }) {
  const activeRef = React.useRef<HTMLLIElement>(null);

  React.useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "center" });
  }, [source, line]);

  return (
    <article aria-label={source.file} className="py-2 pr-2">
      <ol>
        {source.lines.map((text, index) => {
          const number = index + 1;
          const active = number === line;
          const indent = text.length - text.trimStart().length;
          return (
            <li key={number} ref={active ? activeRef : undefined} className={cn("flex", active && "bg-well")}>
              <a
                href={`#${source.window}:${number}`}
                aria-label={`Line ${number}`}
                className={cn("w-12 shrink-0 select-none pr-4 text-right hover:text-key", active ? "text-key" : "text-dim")}
              >
                {number}
              </a>
              <code className="min-w-0 whitespace-pre-wrap break-words font-mono" style={{ paddingLeft: `${indent}ch` }}>
                {tokenize(text.trimStart()).map((token, i) => (
                  <span key={i} className={COLOUR[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </code>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
