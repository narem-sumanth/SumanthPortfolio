#!/usr/bin/env node
/**
 * Generates the Open Graph / Twitter share image (1200x630 PNG).
 *
 * Content comes from data/profile.json (name, role, tagline) and is never
 * hardcoded here. Rendering uses `next/og` (Satori + resvg), which ships with Next.js,
 * so this adds no dependencies.
 *
 * Usage (from repo root):
 *   pnpm og:image                         -> public/og-image.png
 *   pnpm og:image -- --out path/to/x.png  -> custom output path
 *   pnpm og:image -- --font path/to.ttf   -> custom font (TTF/OTF; WOFF2 is not supported)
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
const fontPath = arg("--font");

// Turbo scheme from app/tokens.css
const C = {
  desk: "#0a1270",
  win: "#0d18a6",
  frame: "#dfe3ff",
  ink: "#eceeff",
  key: "#ffe14d",
  bar: "#d0d3de",
  barInk: "#11131f",
};

const profile = JSON.parse(await readFile(resolve(ROOT, "data/profile.json"), "utf8"));
const name = profile.name;
const role = profile.role ?? "Software Development Engineer";
const tagline = profile.tagline ?? "";
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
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

// The site's own screen: menu bar, one double-framed window, status bar.
const tree = row(
  { width: "100%", height: "100%", flexDirection: "column", background: C.desk, fontFamily: "OG" },
  bar(name, site || github || ""),
  row(
    { flex: 1, margin: 24, padding: 10, background: C.win },
    row(
      { flex: 1, padding: 4, border: `2px solid ${C.frame}` },
      row(
        {
          flex: 1,
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 52px",
          border: `2px solid ${C.frame}`,
          color: C.ink,
        },
        row({ fontSize: 124, letterSpacing: -4, lineHeight: 1, color: C.key }, name),
        row({ marginTop: 32, fontSize: 42 }, role),
        row({ marginTop: 10, fontSize: 32 }, tagline),
      ),
    ),
  ),
  bar("README.MD", "C:\\>ask me anything"),
);

const fonts = fontPath
  ? [{ name: "OG", data: await readFile(resolve(process.cwd(), fontPath)), weight: 400, style: "normal" }]
  : undefined; // falls back to the Geist font bundled with next/og

const res = new ImageResponse(tree, { width: 1200, height: 630, ...(fonts ? { fonts } : {}) });
const png = Buffer.from(await res.arrayBuffer());

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, png);
console.log(`✓ OG image written to ${outPath} (${(png.length / 1024).toFixed(1)} KB)`);
