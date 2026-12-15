"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

type Lang = "id" | "en";

interface ArchivePlaceholderProps {
  index: string;
  tag: string;
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
}

export default function ArchivePlaceholder({
  index,
  tag,
  titleId,
  titleEn,
  descId,
  descEn,
}: ArchivePlaceholderProps) {
  const [lang, setLang] = useState<Lang>("id");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("fiksiwiki_lang") as Lang | null;
    if (savedLang === "id" || savedLang === "en") {
      setLang(savedLang);
    }
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isEn = lang === "en";

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] flex flex-col justify-between px-4 py-10 selection:bg-[#DC2626] selection:text-white">
      <div
        className={`w-full max-w-lg mx-auto flex-1 flex flex-col justify-between transition-opacity duration-500 ${
          mounted ? "opacity-100" : "opacity-0"
        }`}
      >
        <div>
          {/* Tombol Kembali */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs text-[#EAE8E3]/70 hover:text-white border border-[#262626] hover:border-[#EAE8E3]/40 px-3 py-1.5 transition-colors"
            >
              <span>←</span>
              <span>{isEn ? "Back to Main Menu" : "Kembali ke Menu Awal"}</span>
            </Link>
          </div>

          {/* Header Arsip */}
          <section className="border border-[#262626] bg-[#0F0F0F]/60 p-5">
            <div className="flex items-center justify-between font-mono text-xs text-[#EAE8E3]/50 mb-3">
              <span>INDEX // {index}</span>
              <span className="border border-[#262626] px-1.5 py-0.5 text-[10px] text-[#EAE8E3]/75">
                [{tag}]
              </span>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-[#EAE8E3]">
              {isEn ? titleEn : titleId}
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#EAE8E3]/70 leading-relaxed">
              {isEn ? descEn : descId}
            </p>

            <div className="mt-6 pt-4 border-t border-[#262626] flex items-center gap-2 font-mono text-xs text-[#DC2626]">
              <span className="inline-block w-2 h-2 bg-[#DC2626] animate-pulse" />
              <span>
                {isEn
                  ? "Status: Under Development (v0.1)"
                  : "Status: Dalam Pengembangan (v0.1)"}
              </span>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-4 border-t border-[#262626] text-center font-mono text-[11px] text-[#EAE8E3]/50 space-y-1">
          <p>v0.1 — VS-AFOCS Narrative System</p>
          <p>© 2026 FiksiWiki. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}
