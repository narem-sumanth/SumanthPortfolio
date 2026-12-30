import type { Profile } from "@/types";
import { ContactForm } from "./contact-form";
import { Heading } from "./heading";

export function Contact({ profile }: { profile: Profile }) {
  return (
    <article>
      <Heading>Contact</Heading>
      <div className="mt-8 grid gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,34rem)_1fr]">
        <ContactForm />
        <ul className="space-y-4">
          {profile.socials.map((social) => (
            <li key={social.url}>
              <h3 className="font-semibold text-key">{social.label}</h3>
              <a
                href={social.url}
                className="break-all text-link underline-offset-4 hover:underline"
                {...(social.url.startsWith("http") && { target: "_blank", rel: "noreferrer noopener" })}
              >
                {social.url.replace(/^(mailto:|https?:\/\/(www\.)?)/, "")}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
