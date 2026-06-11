import type { Metadata } from "next";
import { JetBrains_Mono, Bricolage_Grotesque, Newsreader } from "next/font/google";
import "./globals.css";

const jb = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mono",
  display: "swap",
});
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-warm-display",
  display: "swap",
});
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-warm-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LoveSoccer",
  description: "A home for your league.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${newsreader.variable} ${jb.variable}`}>
      <body className={jb.className}>{children}</body>
    </html>
  );
}
