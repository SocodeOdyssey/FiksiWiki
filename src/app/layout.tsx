import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const loraSerif = Lora({ variable: "--font-serif", subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"] });

export const viewport = { colorScheme: "dark" };

export const metadata: Metadata = {
  title: "FiksiWiki — Ensiklopedia Literasi Naratif",
  description: "Arsip digital dan ensiklopedia literasi naratif murni berbasis sistem VS-AFOCS.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} ${loraSerif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0A0A0A] text-[#EAE8E3]">{children}</body>
    </html>
  );
}
