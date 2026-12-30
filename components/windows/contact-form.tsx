"use client";

import * as React from "react";
import { Button, TextArea, TextField } from "@/components/ui";
import { track } from "@/lib/analytics";
import { apiClient } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type Status = { state: "idle" | "sending" | "sent" } | { state: "failed"; reason: string };

/** The one contact form, used by the contact window and by the terminal when someone asks to get in touch. */
export function ContactForm({ className }: { className?: string }) {
  const [status, setStatus] = React.useState<Status>({ state: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.state === "sending") return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "");
    setStatus({ state: "sending" });
    try {
      await apiClient.submitContact({
        name: value("name"),
        email: value("email"),
        message: value("message"),
        company: value("company"),
      });
      track("contact_submitted");
      setStatus({ state: "sent" });
    } catch (error) {
      setStatus({
        state: "failed",
        reason: error instanceof Error ? error.message : "The message didn't send. Please try again.",
      });
    }
  }

  const box = cn("bg-panel p-2 text-panel-ink shadow-hard", className);

  if (status.state === "sent") {
    return (
      <div className={box} role="status">
        <div className="border border-panel-ink/60 p-5">
          <p className="font-semibold">Message sent</p>
          <p className="mt-1">I&rsquo;ll reply to the email address you gave.</p>
          <Button className="mt-5" onClick={() => setStatus({ state: "idle" })}>
            Send another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={box}>
      <div className="relative space-y-4 border border-panel-ink/60 p-4 sm:p-5">
        <TextField label="Name" name="name" required minLength={2} maxLength={120} autoComplete="name" />
        <TextField label="Email" name="email" type="email" required maxLength={200} autoComplete="email" />
        <TextArea label="Message" name="message" required minLength={5} maxLength={4000} rows={5} />
        {/* Honeypot: people never see it, bots fill it in. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute h-0 w-0 opacity-0"
        />
        {status.state === "failed" && (
          <p role="alert" className="border-l-4 border-bar-hot pl-3 font-semibold">
            {status.reason}
          </p>
        )}
        <Button type="submit" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
