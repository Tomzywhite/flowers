import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes } from "next/font/google";
import "./globals.css";
import { GIFT_CONFIG } from "@/config";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: `For ${GIFT_CONFIG.recipient.petName} — From ${GIFT_CONFIG.sender.name}`,
  description: `A little night-sky garden from ${GIFT_CONFIG.sender.city} to ${GIFT_CONFIG.recipient.city}.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: GIFT_CONFIG.colors.skyTop,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${greatVibes.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-dvh w-full overflow-x-hidden bg-[#08091a] text-[#fff5f8] selection:bg-rose-400/30">
        {children}
      </body>
    </html>
  );
}
