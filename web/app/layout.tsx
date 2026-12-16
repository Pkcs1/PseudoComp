import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ScrollReveal } from "@/components/shell/scroll-reveal";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "PseudoComp | Alpro 1 Pseudocode Roadmap, Judge & Sandbox",
  description:
    "Platform belajar interaktif, bank soal auto-judge, tabel trace, transpilasi Go, dan sandbox IDE untuk Algoritma dan Pemrograman 1 (CAK1BAB3) Telkom University.",
};

const THEME_BOOT_SCRIPT = `(function(){document.documentElement.classList.add("nc-js");try{var t=localStorage.getItem("pseudo-theme");var d=t==="light"?false:t==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:true;document.documentElement.classList.toggle("dark",d);var l=localStorage.getItem("pseudo-locale");if(l==="en"||l==="id"){document.documentElement.lang=l;}}catch(e){document.documentElement.classList.add("dark");}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)] font-sans selection:bg-[var(--nc-brand)]/25 transition-colors">
        {children}
        <ScrollReveal />
      </body>
    </html>
  );
}
