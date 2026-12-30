/** Bitmap-face heading used at the top of every window. */
export function Heading({ as: Tag = "h2", children }: { as?: "h1" | "h2"; children: React.ReactNode }) {
  const size = Tag === "h1" ? "text-[clamp(4rem,11vw,8.5rem)] leading-[0.78]" : "text-[clamp(2.75rem,5vw,4rem)] leading-[0.85]";
  return <Tag className={`font-vga text-key ${size}`}>{children}</Tag>;
}
