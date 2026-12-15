"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";

type Lang = "id" | "en";

const CONTENT = {
  id: {
    description:
      "Arsip digital dan ensiklopedia literasi naratif murni berbasis sistem VS-AFOCS—mengevaluasi skala fiksi melalui konsistensi narasi tanpa metrik fisika maupun matematika.",
    foundedBy: "Didirikan oleh",
    toastSwitch: "Bahasa diubah ke Bahasa Indonesia",
    nav: [
      {
        index: "01",
        title: "Character",
        tag: "ARCHIVE",
        desc: "Katalog OC, Story, Non-Story, Populer & Parodi",
        href: "/characters",
      },
      {
        index: "02",
        title: "Cosmology",
        tag: "VERSE",
        desc: "Arsip Verse & 11 Wadah Eksistensi (P)–(U²)",
        href: "/cosmology",
      },
      {
        index: "03",
        title: "Tiering System",
        tag: "GUIDE",
        desc: "Panduan Lengkap VS-AFOCS Edisi Revisi ke-9",
        href: "/tiering",
      },
      {
        index: "04",
        title: "Forum",
        tag: "SOON",
        desc: "Threads Diskusi Lore & Debat Karakter",
        href: "/forum",
      },
      {
        index: "05",
        title: "Aturan / Rules",
        tag: "CORE",
        desc: "Pedoman Pengajuan, Koin & Anti-NLF",
        href: "/rules",
      },
    ],
  },
  en: {
    description:
      "Digital archive and pure narrative literacy encyclopedia powered by the VS-AFOCS system—evaluating fictional scale through narrative consistency without physics or mathematical metrics.",
    foundedBy: "Founded by",
    toastSwitch: "Language switched to English",
    nav: [
      {
        index: "01",
        title: "Character",
        tag: "ARCHIVE",
        desc: "Catalog of OC, Story, Non-Story, Popular & Parody",
        href: "/characters",
      },
      {
        index: "02",
        title: "Cosmology",
        tag: "VERSE",
        desc: "Verse Archive & 11 Containers of Existence (P)–(U²)",
        href: "/cosmology",
      },
      {
        index: "03",
        title: "Tiering System",
        tag: "GUIDE",
        desc: "Complete VS-AFOCS 9th Revised Edition Guide",
        href: "/tiering",
      },
      {
        index: "04",
        title: "Forum",
        tag: "SOON",
        desc: "Lore Discussion Threads & Character Debates",
        href: "/forum",
      },
      {
        index: "05",
        title: "Rules",
        tag: "CORE",
        desc: "Submission Guidelines, Coins & Anti-NLF",
        href: "/rules",
      },
    ],
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("id");
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<NodeJS.Timeout | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedLang = localStorage.getItem("fiksiwiki_lang") as Lang | null;
    if (savedLang === "id" || savedLang === "en") {
      setLang(savedLang);
    }
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleLogoTap = () => {
    tapCountRef.current += 1;

    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
    }

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      const nextLang: Lang = lang === "id" ? "en" : "id";
      setLang(nextLang);
      localStorage.setItem("fiksiwiki_lang", nextLang);

      const message = CONTENT[nextLang].toastSwitch;
      setToast(message);

      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 2400);
    } else {
      tapTimerRef.current = setTimeout(() => {
        tapCountRef.current = 0;
      }, 1500);
    }
  };

  const t = CONTENT[lang];

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] flex flex-col justify-between px-4 py-10 selection:bg-[#DC2626] selection:text-white">
      {/* Toast Notifikasi Bahasa */}
      <div
        aria-live="polite"
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-none ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        <div className="bg-[#141414] border border-[#262626] text-[#EAE8E3] text-xs font-mono px-3.5 py-1.5 shadow-lg">
          {toast}
        </div>
      </div>

      {/* Kontainer Terpusat Mobile-First */}
      <div
        className={`w-full max-w-lg mx-auto flex-1 flex flex-col justify-between transition-opacity duration-700 ease-out ${
          mounted ? "opacity-100" : "opacity-0"
        }`}
      >
        <div>
          {/* Header & Logo FvsW (Tanpa Kotak & Tanpa Spasi) */}
          <header className="text-center mb-8">
            <button
              type="button"
              onClick={handleLogoTap}
              aria-label="FiksiWiki Logo"
              className="inline-flex items-center justify-center select-none cursor-pointer focus:outline-none active:scale-95 transition-transform"
            >
              <span className="text-[#DC2626] text-6xl font-black leading-none tracking-tighter">
                F
              </span>
              <span
                className="text-white text-xl font-black italic -mx-1 z-10"
                style={{
                  textShadow:
                    "0 0 3px #000, 1px 1px 0 #000, -1px -1px 0 #000",
                }}
              >
                vs
              </span>
              <span className="text-[#2563EB] text-6xl font-black leading-none tracking-tighter">
                W
              </span>
            </button>

            {/* Deskripsi Singkat */}
            <p className="mt-4 text-xs sm:text-sm text-[#EAE8E3]/80 leading-relaxed max-w-md mx-auto">
              {t.description}
            </p>

            {/* Kredit Pendiri & Tautan Medsos Minimalis */}
            <div className="mt-4 pt-3 border-t border-[#262626] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#EAE8E3]/65">
              <span>
                {t.foundedBy}{" "}
                <strong className="text-[#EAE8E3] font-semibold">
                  XoxaMetraclov
                </strong>
              </span>
              <span className="text-[#262626]">•</span>
              <div className="inline-flex items-center gap-2">
                <a
                  href="https://tiktok.com/@abxarnebula_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#EAE8E3]/80 hover:text-white border border-[#262626] hover:border-[#EAE8E3]/40 px-1.5 py-0.5 transition-colors"
                >
                  [TikTok ↗]
                </a>
                <a
                  href="https://youtube.com/@TheFlyingMachiner"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#EAE8E3]/80 hover:text-white border border-[#262626] hover:border-[#EAE8E3]/40 px-1.5 py-0.5 transition-colors"
                >
                  [YouTube ↗]
                </a>
              </div>
            </div>
          </header>

          {/* 5 Tombol Navigasi Persegi Panjang Horizontal (01–05) */}
          <nav aria-label="Main Archive Navigation" className="space-y-2.5">
            {t.nav.map((item) => (
              <Link
                key={item.index}
                href={item.href}
                className="group flex items-center justify-between gap-3 border border-[#262626] bg-[#0F0F0F]/60 hover:bg-[#141414] hover:border-[#EAE8E3]/40 px-3.5 py-3.5 transition-all duration-200"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {/* Nomor Indeks Kiri */}
                  <span className="font-mono text-xs text-[#EAE8E3]/45 group-hover:text-[#DC2626] pt-0.5 transition-colors">
                    {item.index}
                  </span>

                  {/* Judul + Deskripsi Singkat */}
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold tracking-wide text-[#EAE8E3] group-hover:text-white truncate">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#EAE8E3]/60 mt-0.5 line-clamp-1">
                      {item.desc}
                    </p>
                  </div>
                </div>

                {/* Tag Status & Panah Kanan */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-[10px] tracking-wider uppercase px-1.5 py-0.5 border border-[#262626] text-[#EAE8E3]/70 bg-[#0A0A0A]">
                    [{item.tag}]
                  </span>
                  <span className="font-mono text-sm text-[#EAE8E3]/50 group-hover:text-[#EAE8E3] group-hover:translate-x-0.5 transition-all">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </div>

        {/* Footer Versi Dasar */}
        <footer className="mt-12 pt-4 border-t border-[#262626] text-center font-mono text-[11px] text-[#EAE8E3]/50 space-y-1">
          <p>v0.1 — VS-AFOCS Narrative System</p>
          <p>© 2026 FiksiWiki. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}
