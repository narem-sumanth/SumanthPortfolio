"use client";

import type { SocialLink } from "@/types";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui";
import { cn } from "@/lib/utils";
import { WINDOWS, type WindowId } from "@/lib/windows";

const ITEM = "flex items-center px-4 hover:bg-select hover:text-select-ink";

function Hint({ keys, label, onClick }: { keys: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(ITEM, "group gap-2 px-3")}>
      <kbd className="font-mono text-bar-hot group-hover:text-select-ink">{keys}</kbd>
      {label}
    </button>
  );
}

/** Key hints and links on wide screens; the window switcher, in thumb reach, on narrow ones. */
export function StatusBar({
  current,
  socials,
  asking,
  lastDocument,
  onAsk,
  onZoom,
  onSource,
  onBuild,
}: {
  current?: WindowId;
  socials: SocialLink[];
  asking: boolean;
  lastDocument: WindowId;
  onAsk: () => void;
  onZoom: () => void;
  /** Missing when the open window has no code to show. */
  onSource?: () => void;
  onBuild: () => void;
}) {
  return (
    <footer className="shrink-0 bg-bar text-bar-ink">
      <div className="hidden h-8 items-stretch text-sm lg:flex">
        <span className="flex items-center gap-2 pl-4 pr-3">
          <kbd className="font-mono text-bar-hot">Alt 1-{WINDOWS.length}</kbd> Switch window
        </span>
        <Hint keys="Ctrl K" label="Ask" onClick={onAsk} />
        <Hint keys="Alt Z" label="Zoom" onClick={onZoom} />
        {onSource && <Hint keys="Alt S" label="Code" onClick={onSource} />}
        <Hint keys="Alt F9" label="Compile" onClick={onBuild} />
        <span className="ml-auto flex items-stretch">
          {socials.map((social) => (
            <a
              key={social.url}
              href={social.url}
              className={cn(ITEM, "px-3")}
              {...(social.url.startsWith("http") && { target: "_blank", rel: "noreferrer noopener" })}
            >
              {social.label}
            </a>
          ))}
        </span>
      </div>

      <div className="flex h-12 items-stretch pb-[env(safe-area-inset-bottom)] font-semibold lg:hidden">
        <Popover>
          <PopoverTrigger className={cn(ITEM, "flex-1 justify-center data-[state=open]:bg-select data-[state=open]:text-select-ink")}>
            Windows
          </PopoverTrigger>
          <PopoverContent align="start" side="top" className="w-60">
            <nav aria-label="Windows">
              {WINDOWS.map((item, index) => (
                <PopoverClose key={item.id} asChild>
                  <a
                    href={`#${item.id}`}
                    aria-current={item.id === current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 px-3 hover:bg-select hover:text-select-ink",
                      item.id === current && "bg-win text-ink",
                    )}
                  >
                    <span className={item.id === current ? "text-key" : "text-bar-hot"} aria-hidden="true">
                      {index + 1}
                    </span>
                    {item.label}
                  </a>
                </PopoverClose>
              ))}
            </nav>
          </PopoverContent>
        </Popover>
        {asking ? (
          <a href={`#${lastDocument}`} className={cn(ITEM, "flex-1 justify-center border-l border-bar-ink/30")}>
            Back to window
          </a>
        ) : (
          <button type="button" onClick={onAsk} className={cn(ITEM, "flex-1 justify-center border-l border-bar-ink/30")}>
            Ask a question
          </button>
        )}
      </div>
    </footer>
  );
}
