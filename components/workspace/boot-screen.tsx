"use client";

import * as React from "react";
import type { SourceFile } from "@/lib/source";

const FILE_MS = 280;
const LINK_MS = 350;
const DONE_MS = 550;
const BAR_CELLS = 24;

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-6">
      <dt>{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

/**
 * The compile dialog shown on load. It walks through the real files behind the
 * page and their real line counts, then waits for the fonts. Any key, click or tap skips it.
 */
export function BootScreen({
  program,
  sources,
  onDone,
}: {
  program: string;
  sources: SourceFile[];
  onDone: () => void;
}) {
  // 0..n-1 compiling that file, n linking, n+1 finished.
  const [step, setStep] = React.useState(0);
  const linking = step === sources.length;
  const finished = step > sources.length;

  React.useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

    function finish() {
      if (cancelled) return;
      cancelled = true;
      onDone();
    }

    async function build() {
      if ("built" in document.documentElement.dataset) return finish();
      for (let next = 1; next <= sources.length; next++) {
        await wait(FILE_MS);
        if (cancelled) return;
        setStep(next);
      }
      await Promise.all([wait(LINK_MS), Promise.race([document.fonts.ready, wait(2000)])]);
      if (cancelled) return;
      setStep(sources.length + 1);
      await wait(DONE_MS);
      finish();
    }
    void build();

    window.addEventListener("keydown", finish);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", finish);
    };
  }, [sources, onDone]);

  const compiled = sources.slice(0, step);
  const lines = compiled.reduce((sum, source) => sum + source.lines.length, 0);
  const cells = Math.round((Math.min(step, sources.length + 1) / (sources.length + 1)) * BAR_CELLS);

  return (
    <div className="boot fixed inset-0 z-50 overflow-hidden bg-well text-dim" onPointerDown={onDone}>
      <p role="status" className="sr-only">
        Loading
      </p>
      <div aria-hidden="true">
        <div className="p-5 sm:p-8">
          <p className="text-ink">C:\&gt;make {program.toLowerCase()}</p>
          {sources.slice(0, step + 1).map((source, index) => (
            <p key={source.file}>
              {source.file}
              {index < step && <span className="text-key"> {source.lines.length} lines</span>}
            </p>
          ))}
          {step >= sources.length && <p>Linking {program.toLowerCase()}</p>}
          {finished && <p className="text-ink">C:\&gt;{program.toLowerCase()}</p>}
        </div>

        <div className="absolute left-1/2 top-[58%] w-[min(26rem,calc(100vw-3rem))] -translate-x-1/2 -translate-y-1/2 bg-panel p-2 text-panel-ink shadow-hard sm:top-1/2">
          <div className="border border-panel-ink/60 px-5 py-4">
            <p className="text-center font-semibold">{finished ? "Success" : linking ? "Linking" : "Compiling"}</p>
            <dl className="mt-4">
              <Stat label="Output" value={program} />
              <Stat label="File" value={sources[Math.min(step, sources.length - 1)]?.file} />
              <Stat label="Files compiled" value={`${compiled.length} of ${sources.length}`} />
              <Stat label="Lines compiled" value={lines} />
            </dl>
            <div className="mt-4 flex h-5 gap-0.5 bg-win p-0.5">
              {Array.from({ length: BAR_CELLS }, (_, i) => (
                <span key={i} className={i < cells ? "flex-1 bg-key" : "flex-1"} />
              ))}
            </div>
            <p className="mt-4 text-center text-panel-dim">Press any key or tap to skip</p>
          </div>
        </div>
      </div>
    </div>
  );
}
