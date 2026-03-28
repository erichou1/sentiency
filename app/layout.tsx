import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Sentiency — Real-time Prompt Injection Defense",
  description:
    "A Chrome browser extension that detects and neutralizes prompt injection attacks, adversarial AI content, and hidden instructions — entirely in your browser. No backend. No telemetry.",
  keywords: [
    "prompt injection",
    "AI security",
    "browser extension",
    "Chrome extension",
    "LLM security",
    "adversarial content",
  ],
  openGraph: {
    title: "Sentiency — Real-time Prompt Injection Defense",
    description:
      "Stop prompt injection in real time. Six detection engines, zero backend servers, Gemini-powered classification — entirely in your browser.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-zinc-950 text-zinc-50">
        <div className="scan-line" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
