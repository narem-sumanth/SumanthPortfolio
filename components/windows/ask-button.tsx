"use client";

import { Button } from "@/components/ui";
import { useWorkspace } from "@/components/workspace/workspace-context";

/** Puts a question to the terminal from inside a document. */
export function AskButton({ question, children }: { question: string; children: React.ReactNode }) {
  const { ask } = useWorkspace();
  return <Button onClick={() => ask(question)}>{children}</Button>;
}
