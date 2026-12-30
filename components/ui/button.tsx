import * as React from "react";
import { cn } from "@/lib/utils";

/** A text-mode push button: a solid block whose hard shadow closes up when it is pressed. */
export const buttonClass =
  "inline-flex min-h-10 items-center justify-center bg-select px-5 py-1.5 font-semibold text-select-ink shadow-key " +
  "transition-[transform,box-shadow] duration-75 hover:underline hover:underline-offset-4 " +
  "active:translate-x-1 active:translate-y-1 active:shadow-none " +
  "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:no-underline";

export function Button({ className, type = "button", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn(buttonClass, className)} {...props} />;
}

export function LinkButton({ className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cn(buttonClass, className)} {...props} />;
}
