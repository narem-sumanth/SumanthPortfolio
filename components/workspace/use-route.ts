"use client";

import * as React from "react";
import { parseHash, type Route } from "@/lib/windows";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The open window lives in the URL hash, so every window can be linked to and Back works. */
export function useRoute(): Route {
  const hash = React.useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  return React.useMemo(() => parseHash(hash), [hash]);
}
