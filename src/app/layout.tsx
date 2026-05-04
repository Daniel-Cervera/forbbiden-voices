import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Forbidden Voices | Sello Discográfico",
    template: "%s | Forbidden Voices",
  },
  description:
    "Plataforma de distribución y management para artistas del ecosistema Zorakode. Afíliate, sube tu música y gestiona tu merch.",
  keywords: ["sello discográfico", "música independiente", "Zorakode", "artistas", "distribución musical"],
  openGraph: {
    title: "Forbidden Voices",
    description: "El ecosistema Zorakode. Tu música, tu marca.",
    type: "website",
    locale: "es_ES",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
