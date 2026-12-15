"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Lang = "id" | "en";

const DATA = {
  id: {
    kicker: "ENSIKLOPEDIA LITERASI NARATIF • SISTEM VS-AFOCS",
    desc: "Arsip digital literasi naratif murni—mengevaluasi skala fiksi lewat konsistensi cerita tanpa metrik fisika maupun matematika.",
    by: "Didirikan oleh",
    toast: "Bahasa diubah ke Bahasa Indonesia",
    search: "Cari karakter, kosmologi, atau istilah...",
    toc: "DAFTAR ISI & INDEKS ARSIP",
    nav: [
      { idx: "I.", title: "Character", desc: "Katalog OC, Story, Non-Story, Populer & Parodi", href: "/characters" },
      { idx: "II.", title: "Cosmology", desc: "Arsip Verse & 11 Wadah Eksistensi (P)–(U²)", href: "/cosmology" },
      { idx: "III.", title: "Tiering System", desc: "Panduan Lengkap VS-AFOCS Edisi Revisi ke-9", href: "/tiering" },
      { idx: "IV.", title: "Forum", desc: "Threads Diskusi Lore & Debat Karakter", href: "/forum" },
      { idx: "V.", title: "Aturan / Rules", desc: "Pedoman Pengajuan, Koin & Anti-NLF", href: "/rules" },
    ],
  },
  en: {
    kicker: "NARRATIVE LITERACY ENCYCLOPEDIA • VS-AFOCS SYSTEM",
    desc: "Pure narrative literacy digital archive—evaluating fictional scale via story consistency without physics or mathematical metrics.",
    by: "Founded by",
    toast: "Language switched to English",
    search: "Search characters, cosmology, or terms...",
    toc: "TABLE OF CONTENTS & ARCHIVE INDEX",
    nav: [
      { idx: "I.", title: "Character", desc: "Catalog of OC, Story, Non-Story, Popular & Parody", href: "/characters" },
      { idx: "II.", title: "Cosmology", desc: "Verse Archive & 11 Containers of Existence (P)–(U²)", href: "/cosmology" },
      { idx: "III.", title: "Tiering System", desc: "Complete VS-AFOCS 9th Revised Edition Guide", href: "/tiering" },
      { idx: "IV.", title: "Forum", desc: "Lore Discussion Threads & Character Debates", href: "/forum" },
      { idx: "V.", title: "Rules", desc: "Submission Guidelines, Coins & Anti-NLF Policy", href: "/rules" },
    ],
  },
};

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("id");
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const taps = useRef(0);
  const timer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("fiksiwiki_lang") as Lang | null;
    if (saved === "id" || saved === "en") setLang(saved);
  }, []);

  const onLogoTap = () => {
    taps.current += 1;
    if (timer.current) clearTimeout(timer.current);
    if (taps.current >= 5) {
      taps.current = 0;
      const next: Lang = lang === "id" ? "en" : "id";
      setLang(next);
      localStorage.setItem("fiksiwiki_lang", next);
      setToast(DATA[next].toast);
      setTimeout(() => setToast(null), 2200);
    } else {
      timer.current = setTimeout(() => { taps.current = 0; }, 1500);
    }
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push("/characters?q=" + encodeURIComponent(query.trim()));
  };

  const t = DATA[lang];
  const list = query.trim()
    ? t.nav.filter((n) => (n.title + n.desc).toLowerCase().includes(query.toLowerCase()))
    : t.nav;

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] flex flex-col justify-between px-5 py-10">
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#141414] border border-[#262626] text-xs font-mono px-3.5 py-1.5">
          {toast}
        </div>
          <svg viewBox="0 0 280 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FvsW FiksiWiki Logo" className="mx-auto mt-3 block w-52 h-auto select-none overflow-visible"><g transform="skewX(-12) translate(32, 4)"><text x="12" y="76" fill="#DC2626" fontFamily="Impact, Arial Black, sans-serif" fontWeight="900" fontSize="82" letterSpacing="-5">F</text><text x="48" y="64" fill="#FFFFFF" stroke="#000000" strokeWidth="4" paintOrder="stroke fill" fontFamily="Arial Black, Impact, sans-serif" fontWeight="900" fontStyle="italic" fontSize="28" letterSpacing="-2">vs</text><text x="64" y="76" fill="#2563EB" fontFamily="Impact, Arial Black, sans-serif" fontWeight="900" fontSize="82" letterSpacing="-5">W</text><text x="86" y="103" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontWeight="900" fontStyle="italic" fontSize="21" letterSpacing="0.5">FiksiWiki</text></g></svg>
      )}

      <div className="w-full max-w-xl mx-auto flex-1 flex flex-col justify-between">
        <div>
          <header className="text-center pb-6 border-b border-[#262626]">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#EAE8E3]/45 mb-3">{t.kicker}</p>
            <button type="button" onClick={onLogoTap} className="inline-flex items-center justify-center select-none active:scale-95 transition-transform">
              
            </button>
            <p className="mt-4 text-xs sm:text-sm text-[#EAE8E3]/80 leading-relaxed max-w-md mx-auto">{t.desc}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-[#EAE8E3]/60">
              <span>{t.by} <strong className="text-[#EAE8E3]">XoxaMetraclov</strong></span>
              <span>•</span>
              <a href="https://tiktok.com/@abxarnebula_" target="_blank" rel="noopener noreferrer" className="underline decoration-[#404040] underline-offset-4 hover:text-white">TikTok ↗</a>
              <span>•</span>
              <a href="https://youtube.com/@TheFlyingMachiner" target="_blank" rel="noopener noreferrer" className="underline decoration-[#404040] underline-offset-4 hover:text-white">YouTube ↗</a>
            </div>
          </header>

          <form onSubmit={onSearch} className="mt-6 relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="w-full bg-transparent border-b border-[#333333] focus:border-[#EAE8E3] py-2.5 pr-14 text-xs sm:text-sm text-[#EAE8E3] placeholder:text-[#EAE8E3]/40 focus:outline-none"
            />
            {query.trim() && (
              <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#EAE8E3]/70 hover:text-white">
                Cari →
              </button>
            )}
          </form>

          <section className="mt-8">
            <div className="flex items-center justify-between border-b border-[#262626] pb-2 font-mono text-[10px] tracking-widest text-[#EAE8E3]/50">
              <span>{t.toc}</span>
              <span>VOL. 01</span>
            </div>
            <ul className="divide-y divide-[#1F1F1F]">
              {(list.length ? list : t.nav).map((item) => (
                <li key={item.idx}>
                  <Link href={item.href} className="group flex items-baseline justify-between gap-4 py-3.5 hover:bg-[#111111]/60 transition-colors">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-serif italic text-xs text-[#EAE8E3]/45 group-hover:text-[#DC2626] w-5 shrink-0">{item.idx}</span>
                      <div className="min-w-0">
                        <h2 className="font-serif text-base font-semibold text-[#EAE8E3] group-hover:text-white">{item.title}</h2>
                        <p className="text-xs text-[#EAE8E3]/60 mt-0.5 truncate">{item.desc}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#EAE8E3]/40 group-hover:text-[#EAE8E3] group-hover:translate-x-0.5 transition-all shrink-0">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
          

        <footer className="mt-12 pt-4 border-t border-[#262626] text-center font-mono text-[11px] text-[#EAE8E3]/50 space-y-1">
          <p>v0.1 — VS-AFOCS Narrative System</p>
          <p>© 2026 FiksiWiki. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}
