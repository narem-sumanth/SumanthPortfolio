"use client";

import * as React from "react";

interface WorkspaceValue {
  /** The compile screen is still covering the page. */
  building: boolean;
  /** The project open in the projects window, by slug. */
  project?: string;
  /** Sends a question to the terminal and brings it into view. */
  ask: (question: string) => void;
}

export const WorkspaceContext = React.createContext<WorkspaceValue | null>(null);

export function useWorkspace(): WorkspaceValue {
  const value = React.useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside <Workspace>");
  return value;
}
