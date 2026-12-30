import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { TooltipProvider } from "@/components/ui";
import { AppChrome } from "@/components/layout/app-chrome";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { getMetadata } from "./metadata";
import { portfolio } from "@/lib/portfolio";
import "./globals.css";

// Variable font (weight omitted on purpose — loads the full wght range) with
// the extra `wdth` axis, so display type can be set at a condensed stretch
// via `font-stretch` while body text stays at its normal width.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = getMetadata();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`dark ${archivo.variable}`}
      style={{ backgroundColor: "rgb(7,18,13)" }}
    >
      <body>
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>
            <AppChrome profile={portfolio.getProfile()}>{children}</AppChrome>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
