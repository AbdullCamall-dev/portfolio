import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Geist, Plus_Jakarta_Sans } from "next/font/google";
import { profile } from "@/content/profile";
import { introBootstrap } from "@/components/intro-bootstrap";
import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display-family",
  display: "swap",
});

const text = Figtree({
  subsets: ["latin"],
  variable: "--font-text-family",
  display: "swap",
});

const interfaceFont = Geist({
  subsets: ["latin"],
  variable: "--font-mono-family",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: profile.seo.siteUrl ? new URL(profile.seo.siteUrl) : undefined,
  title: `${profile.name} | ${profile.title}`,
  description: `${profile.title}. ${profile.education}. ${profile.location}.`,
  authors: [{ name: profile.name }],
  alternates: profile.seo.siteUrl ? { canonical: profile.seo.siteUrl } : undefined,
  openGraph: {
    type: "website",
    locale: profile.locale.replace("-", "_"),
    title: `${profile.name} | ${profile.title}`,
    description: profile.hero.description,
    siteName: profile.name,
    ...(profile.seo.siteUrl ? { url: profile.seo.siteUrl } : {}),
    images: profile.seo.siteUrl ? [{ url: new URL("/og", profile.seo.siteUrl).href, width: 1200, height: 630, alt: `${profile.name} | ${profile.title}` }] : undefined,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={profile.locale}
      suppressHydrationWarning
      className={`${display.variable} ${text.variable} ${interfaceFont.variable}`}
    >
      <head><script id="intro-bootstrap" dangerouslySetInnerHTML={{ __html: introBootstrap }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
