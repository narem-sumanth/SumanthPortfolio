import type { Metadata, Viewport } from "next";
import { Red_Hat_Mono, VT323 } from "next/font/google";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { BOOT_SCRIPT } from "@/lib/boot";
import { getMetadata } from "./metadata";
import "./globals.css";

const text = Red_Hat_Mono({ subsets: ["latin"], variable: "--font-text", display: "swap" });
const pixel = VT323({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" });

export const metadata: Metadata = getMetadata();

// The page is one fixed screen, so the on-screen keyboard has to shrink it rather than cover the prompt.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${text.variable} ${pixel.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
