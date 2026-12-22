import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const loraSerif = Lora({ variable: "--font-serif", subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"] });

export const viewport = { colorScheme: "dark" };

export const metadata: Metadata = {
  title: "FiksiWiki (FvsW) — Open-Source Narrative Powerscaling & VS-AFOCS Tiering Wiki",
  description: "Alternatif VS Battles Wiki (VSBW) berbasis literasi naratif murni tanpa matematika/fisika. Proyek Open-Source (MIT) mencari pengurus & kontributor baru.",
  keywords: [
    "FiksiWiki", "VS-AFOCS", "VSBW alternative", "VS Battles Wiki alternatif",
    "powerscaling wiki", "narrative tiering system", "OC tiering",
    "open source wiki", "nextjs supabase wiki", "karakter fiksi"
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} ${loraSerif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0A0A0A] text-[#EAE8E3]">{children}</body>
    </html>
  );
}
