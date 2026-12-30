import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A framed window. The title and controls sit in the frame line itself, and
 * the content scrolls inside. Which frame is doubled is decided in globals.css.
 */
export function Window({
  title,
  corner,
  footer,
  scrollRef,
  className,
  children,
  ...props
}: {
  title: string;
  /** Shown in the top-right of the frame: the window number, or a control. */
  corner?: React.ReactNode;
  footer?: React.ReactNode;
  scrollRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "title">) {
  return (
    <section aria-label={title} className={cn("relative min-h-0 min-w-0 flex-col bg-win px-3.5 pb-5 pt-7", className)} {...props}>
      <div className="win-frame" aria-hidden="true" />
      <p className="absolute left-1/2 top-0 max-w-[60%] -translate-x-1/2 truncate bg-win px-2 leading-5 text-ink">{title}</p>
      {corner && <div className="absolute right-6 top-0 bg-win px-1.5 leading-5">{corner}</div>}
      <div ref={scrollRef} data-scroller className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
      {footer}
    </section>
  );
}
