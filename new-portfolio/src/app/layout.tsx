import type { Metadata } from "next";
import { Inter_Tight, Fragment_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";
import "./udito.css";

/* UDITO sets in PP Neue Montreal (licensed). Inter Tight is its own documented fallback. */
const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-ud-sans",
});

const mono = Fragment_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-ud-mono",
});

export const metadata: Metadata = {
  title: "Pavan Sai Reddy Pendry | Software Engineer · Backend, Data, ML",
  description:
    "Software engineer building backend systems, data pipelines and ML models that hold up in production.",
  metadataBase: new URL("https://www.pavansaipendry.dev"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Pavan Sai Reddy Pendry | Software Engineer · Backend, Data, ML",
    description:
      "Software engineer building backend systems, data pipelines and ML models that hold up in production.",
    type: "website",
    url: "https://www.pavansaipendry.dev",
    siteName: "Pavan Sai Reddy Pendry",
    // New file name so WhatsApp, LinkedIn and others fetch it fresh instead of reusing the old hero.
    images: [
      {
        url: "https://www.pavansaipendry.dev/og-2026-12.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Pavan Sai Reddy Pendry: From paper to production",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pavan Sai Reddy Pendry | Software Engineer · Backend, Data, ML",
    description:
      "Software engineer building backend systems, data pipelines and ML models that hold up in production.",
    images: ["https://www.pavansaipendry.dev/og-2026-12.jpg"],
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='12' fill='%23044ab3'/><text x='32' y='43' text-anchor='middle' font-family='monospace' font-weight='700' font-size='22' fill='%23ffffff' letter-spacing='1'>PSR</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sans.variable} ${mono.variable} antialiased`}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
