"use client";

import { apiClient } from "@/lib/api-client";
import { ContactCard, type ContactCardValues } from "@/components/ui";
import { track } from "@/lib/analytics";

export function ContactFlow() {
  return (
    <ContactCard
      onSubmit={async (values: ContactCardValues) => {
        track("contact_submitted");
        await apiClient.submitContact(values);
      }}
    />
  );
}
