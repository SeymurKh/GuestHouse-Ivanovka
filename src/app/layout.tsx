import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const SITE_URL = "https://roomguesthouse.com";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ROOM Guest Houses — гостевые дома в Ивановке, Исмаиллы",
    template: "%s | ROOM Guest Houses",
  },
  description:
    "Гостевые дома ROOM в посёлке Ивановка (Исмаиллы, Азербайджан): бассейн, сауна, джакузи, терраса, завтрак и парковка. Приватная территория, бронирование онлайн и по WhatsApp.",
  keywords: [
    "гостевой дом Ивановка",
    "гостевые дома Исмаиллы",
    "снять дом Исмаиллы",
    "дом с бассейном Исмаиллы",
    "отдых в горах Азербайджана",
    "ROOM Guest Houses",
    "İvanovka qonaq evi",
    "İsmayıllı qonaq evi",
    "guest house Ivanovka",
    "Ismayilli guest house",
  ],
  authors: [{ name: "ROOM Guest Houses" }],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "ROOM Guest Houses — гостевые дома в Ивановке, Исмаиллы",
    description:
      "Бассейн, сауна, джакузи, терраса и завтрак. Приватная территория в посёлке Ивановка (Исмаиллы).",
    type: "website",
    url: SITE_URL,
    siteName: "ROOM Guest Houses",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title: "ROOM Guest Houses — гостевые дома в Ивановке, Исмаиллы",
    description:
      "Бассейн, сауна, джакузи, терраса и завтрак. Приватная территория в посёлке Ивановка (Исмаиллы).",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${montserrat.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}