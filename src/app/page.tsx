"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FounderQueueModal, CharacterDetailModal, FullCharacterItem } from "@/components/CharacterDetailAndQueue";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { isFounderUser } from "@/lib/founder";
import EditableText from "@/components/EditableText";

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
      { idx: "II.", title: "Existence", desc: "Arsip Verse & 11 Wadah Eksistensi (P)–(U²)", href: "/existence" },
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
      { idx: "II.", title: "Existence", desc: "Verse Archive & 11 Containers of Existence (P)–(U²)", href: "/existence" },
      { idx: "III.", title: "Tiering System", desc: "Complete VS-AFOCS 9th Revised Edition Guide", href: "/tiering" },
      { idx: "IV.", title: "Forum", desc: "Lore Discussion Threads & Character Debates", href: "/forum" },
      { idx: "V.", title: "Rules", desc: "Submission Guidelines, Coins & Anti-NLF Policy", href: "/rules" },
    ],
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("id");
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const [isFounder, setIsFounder] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [pendingChars, setPendingChars] = useState<FullCharacterItem[]>([]);
  const [pendingVerses, setPendingVerses] = useState<any[]>([]);
  const [inspectChar, setInspectChar] = useState<FullCharacterItem | null>(null);
  const [profile, setProfile] = useState<{ username: string; account_type: string; coins: number } | null>(null);
  const [founder, setFounder] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    async function loadUserProfile() {
      const { data: { session } } = await supabase!.auth.getSession();
      const user = session?.user;
      setFounder(isFounderUser(user));
      if (!user) {
        setProfile(null);
        return;
      }
      loadFounderQueue();

      const { data: prof } = await supabase!
        .from("profiles")
        .select("username, account_type, coins")
        .eq("id", user.id)
        .maybeSingle();

      if (prof) {
        setProfile(prof);
      } else {
        const provider = user.app_metadata?.provider || "email";
        const fallbackName =
          user.user_metadata?.username ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "pengaju";
        setProfile({
          username: fallbackName,
          account_type: provider === "google" ? "gmail" : "fiksiwiki",
          coins: provider === "google" ? 3 : 0,
        });
      }
    }

    loadUserProfile();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadUserProfile();
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  
  async function loadFounderQueue() {
    const sb = getSupabase();
    if (!sb) return;
    const { data: s } = await sb.auth.getSession();
    const f = isFounderUser(s.session?.user);
    setIsFounder(f);
    if (!f) return;
    const { data: pc } = await sb.from("characters").select("*").eq("submission_status", "PENDING_FOUNDER").order("created_at", { ascending: false });
    if (pc) setPendingChars(pc as FullCharacterItem[]);
    const { data: pv } = await sb.from("verses").select("*").eq("submission_status", "PENDING_FOUNDER").order("created_at", { ascending: false });
    if (pv) setPendingVerses(pv);
  }

  async function handleLogout() {
    const supabase = getSupabase();
    await supabase?.auth.signOut();
    setProfile(null);
  }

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
      )}

      <div className="w-full max-w-xl mx-auto flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-6 pb-3 border-b border-[#262626] flex items-center justify-between text-[11px] font-mono">
            {profile ? (
              <>
                <div className="flex flex-col items-start gap-0.5">
                  <span className="text-[#EAE8E3] font-bold">@{profile.username}{founder && <span className="text-amber-300 ml-1">(Founder)</span>}</span>
                  {(profile.account_type === "gmail" || profile.account_type === "google") ? (
                    <span className="text-amber-400 text-[10px]">koin: {profile.coins}</span>
                  ) : (
                    <span className="text-emerald-400 text-[10px]">FiksiWiki Account</span>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <button type="button" onClick={handleLogout} className="text-[#EAE8E3]/55 underline underline-offset-4 hover:text-white">Keluar</button>
                  {founder && (
                    <button
                      type="button"
                      onClick={() => setQueueOpen(true)}
                      className="relative px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold shadow"
                    >
                      ★ Submission
                      {(pendingChars.length + pendingVerses.length) > 0 && (
                        <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center border border-[#0A0A0A]">
                          {pendingChars.length + pendingVerses.length}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[#EAE8E3]/70">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect width="24" height="24" rx="12" fill="#262626" />
                    <circle cx="12" cy="9.5" r="3.6" fill="#9CA3AF" />
                    <path d="M5.5 20.5C5.5 16.91 8.41 14 12 14C15.59 14 18.5 16.91 18.5 20.5H5.5Z" fill="#9CA3AF" />
                  </svg>
                  <span>Guest Mode</span>
                </div>
                <Link href="/auth" className="text-[#EAE8E3] underline underline-offset-4 hover:text-white">Masuk / Daftar →</Link>
              </>
            )}
          </div>

          <header className="text-center pb-6 border-b border-[#262626]">
            <EditableText textKey={`home_kicker_${lang}`} fallback={t.kicker} as="p" className="font-mono text-[10px] tracking-[0.2em] text-[#EAE8E3]/45 mb-3" />
            <button type="button" onClick={onLogoTap} className="inline-flex items-center justify-center select-none active:scale-95 transition-transform">
              <svg width="150" height="54" viewBox="0 0 150 54" fill="none" aria-label="FvsW">
                <g transform="skewX(-12) translate(16, 0)">
                  <path d="M12 6H46V15H23V24H42V33H23V48H12V6Z" fill="#DC2626" />
                  <path d="M68 6H79L86 33L93 6H103L110 33L117 6H128L116 48H105L98 22L91 48H80L68 6Z" fill="#2563EB" />
                  <text x="57" y="34" textAnchor="middle" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" paintOrder="stroke" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="20">vs</text>
                </g>
              </svg>
            </button>
            <EditableText textKey={`home_desc_${lang}`} fallback={t.desc} as="p" multiline className="mt-4 text-xs sm:text-sm text-[#EAE8E3]/80 leading-relaxed max-w-md mx-auto" />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-[#EAE8E3]/60">
              <span>{t.by} <strong className="text-[#EAE8E3]">XoxaMetraclov</strong></span>
              <span>•</span>
              <a href="https://tiktok.com_" target="_blank" rel="noopener noreferrer" className="underline decoration-[#404040] underline-offset-4 hover:text-white">TikTok ↗</a>
              <span>•</span>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="underline decoration-[#404040] underline-offset-4 hover:text-white">YouTube ↗</a>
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
                        <EditableText textKey={`home_nav_title_${lang}_${item.idx}`} fallback={item.title} as="h2" className="font-serif text-base font-semibold text-[#EAE8E3] group-hover:text-white" />
                        <EditableText textKey={`home_nav_desc_${lang}_${item.idx}`} fallback={item.desc} as="p" className="text-xs text-[#EAE8E3]/60 mt-0.5 truncate" />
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
      <FounderQueueModal
        isOpen={queueOpen}
        onClose={() => setQueueOpen(false)}
        pendingChars={pendingChars}
        pendingVerses={pendingVerses}
        onRefresh={loadFounderQueue}
        onInspectChar={(c) => setInspectChar(c)}
        onOpenCreateProfile={() => router.push("/characters?create=1")}
      />
      <CharacterDetailModal character={inspectChar} onClose={() => setInspectChar(null)} />
    </main>
  );
}
