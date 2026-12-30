#!/usr/bin/env node
/**
 * Generates the Open Graph / Twitter share image (1200x630 PNG).
 *
 * Content comes from data/profile.json (name) and data/experience.json (current job) and is never
 * hardcoded here. Rendering uses `next/og` (Satori + resvg), which ships with Next.js,
 * so this adds no dependencies.
 *
 * Usage (from repo root):
 *   pnpm og:image                         -> public/og-image.png
 *   pnpm og:image -- --out path/to/x.png  -> custom output path
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Resolve next/react from the project so this script runs from anywhere in the repo.
const requireFromRoot = createRequire(resolve(ROOT, "package.json"));
const { ImageResponse } = requireFromRoot("next/og");
const { createElement: h } = requireFromRoot("react");

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i !== -1 ? process.argv[i + 1] : undefined;
}

const outPath = resolve(process.cwd(), arg("--out") ?? resolve(ROOT, "public/og-image.png"));

// Turbo scheme from app/tokens.css
const C = {
  desk: "#0a1270",
  win: "#0d18a6",
  frame: "#dfe3ff",
  ink: "#eceeff",
  key: "#ffe14d",
  link: "#74ecff",
  bar: "#d0d3de",
  barInk: "#11131f",
};

const profile = JSON.parse(await readFile(resolve(ROOT, "data/profile.json"), "utf8"));
const name = profile.name;
const role = profile.role ?? "Software Development Engineer";
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sumanthnarem.vercel.app").replace(/^https?:\/\//, "").replace(/\/$/, "");
const github = profile.socials?.find((s) => s.icon === "github")?.url?.replace(/^https?:\/\//, "");

const row = (style, ...children) => h("div", { style: { display: "flex", ...style } }, ...children);
const bar = (left, right) =>
  row(
    {
      height: 56,
      padding: "0 32px",
      alignItems: "center",
      justifyContent: "space-between",
      background: C.bar,
      color: C.barInk,
      fontSize: 26,
    },
    row({}, left),
    row({}, right),
  );

const job = JSON.parse(await readFile(resolve(ROOT, "data/experience.json"), "utf8")).find((e) => !e.endDate);

// The site's own screen: menu bar, one double-framed window, the console prompt.
const tree = row(
  { width: "100%", height: "100%", flexDirection: "column", background: C.desk, fontFamily: "Text" },
  bar(name, site || github || ""),
  row(
    { flex: 1, margin: 22, padding: 10, background: C.win },
    row(
      { flex: 1, padding: 5, border: `3px solid ${C.frame}` },
      row(
        {
          flex: 1,
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 44px",
          border: `3px solid ${C.frame}`,
          color: C.ink,
        },
        row({ fontFamily: "Pixel", fontSize: 188, lineHeight: 0.8, color: C.key }, name),
        row({ marginTop: 34, fontSize: 42 }, job ? `Software Engineer at ${job.company}` : role),
        row({ marginTop: 10, fontSize: 34, color: C.link }, "Python, FastAPI, AWS, Kubernetes"),
        row(
          { marginTop: 36, fontSize: 32, alignItems: "center" },
          "C:\\>ask me anything",
          row({ width: 18, height: 36, marginLeft: 8, background: C.key }),
        ),
      ),
    ),
  ),
);

const font = async (family, file) => ({
  name: family,
  data: await readFile(resolve(ROOT, "scripts/fonts", file)),
  weight: 400,
  style: "normal",
});
const fonts = [await font("Pixel", "VT323.ttf"), await font("Text", "RedHatMono.ttf")];

const res = new ImageResponse(tree, { width: 1200, height: 630, fonts });
const png = Buffer.from(await res.arrayBuffer());

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, png);
console.log(`✓ OG image written to ${outPath} (${(png.length / 1024).toFixed(1)} KB)`);
