import type { Metadata, Viewport } from "next";
import { Yatra_One } from "next/font/google";
import { getContent } from "@/lib/content";
import "./globals.css";

const yatraOne = Yatra_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Percent-encoded weight separator (%3B) avoids HTTP 400 on proxies that reject literal ";"
const HIND_STYLESHEET_URL =
  "https://fonts.googleapis.com/css2?family=Hind:wght@400%3B500%3B600&display=swap";

const content = getContent();

export const metadata: Metadata = {
  title: `${content.owner.name} — Kaavad Portfolio`,
  description: `${content.owner.title} · ${content.owner.tagline} ${content.owner.bio}`,
  applicationName: "Kaavad Portfolio",
  keywords: [
    content.owner.name,
    "Kaavad Portfolio",
    "AI Engineering",
    "Data Engineering",
    "Interactive 3D Portfolio",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0907",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${yatraOne.variable} dark`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={HIND_STYLESHEET_URL} />
      </head>
      <body className="min-h-[100dvh] bg-soot font-body text-ivory antialiased overscroll-none selection:bg-flame/30 selection:text-ivory">
        {children}
      </body>
    </html>
  );
}
