import * as React from "react";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full border-0 bg-win px-3 py-2 text-base text-ink caret-key focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-panel-ink";

function FieldShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-semibold">{label}</span>
      {children}
    </label>
  );
}

export function TextField({
  label,
  className,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label}>
      <input className={cn(inputClass, className)} {...props} />
    </FieldShell>
  );
}

export function TextArea({
  label,
  className,
  ...props
}: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell label={label}>
      <textarea className={cn(inputClass, "resize-y", className)} {...props} />
    </FieldShell>
  );
}
