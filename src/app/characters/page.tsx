"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { isFounderUser } from "@/lib/founder";
import EditableText from "@/components/EditableText";
import SubmissionHubModal from "@/components/SubmissionHubModal";
import { CharacterDetailModal, FounderQueueModal, FullCharacterItem } from "@/components/CharacterDetailAndQueue";

interface Profile {
  id: string;
  username: string;
  account_type: "google" | "gmail" | "fiksiwiki";
  coins: number;
  is_banned?: boolean;
}

interface CharacterItem {
  id: string;
  author_id: string;
  author_username: string;
  name: string;
  verse_name: string;
  category: "OC" | "Story" | "Non-Story" | "Populer" | "Parodi";
  claimed_tier: string;
  final_tier?: string | null;
  dfns: string;
  dmg: string;
  speed: string;
  deskripsi: string;
  abilities_fisik: string;
  abilities_elemen: string;
  abilities_hax: string;
  bukti_teks: string;
  ai_summary: { intisari_kekuatan?: string; rekomendasi_tier_admin?: string } | null;
  coin_cost: number;
  coin_reward: number;
  vote_score: number;
  community_status: "ai_audited" | "community_verified" | "needs_revision";
}

const CATEGORIES = ["Semua", "OC", "Story", "Non-Story", "Populer", "Parodi"] as const;
const COST_MAP: Record<CharacterItem["category"], number> = {
  OC: 3, Story: 2, "Non-Story": 2, Populer: 1, Parodi: 1,
};

function CharactersContent() {
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [founder, setFounder] = useState(false);
  const [chars, setChars] = useState<CharacterItem[]>([]);
  const [bannedMap, setBannedMap] = useState<Record<string, boolean>>({});
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState("Semua");
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [openId, setOpenId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [selectedChar, setSelectedChar] = useState<FullCharacterItem | null>(null);
  const [pendingVerses, setPendingVerses] = useState<any[]>([]);
  const [founderInstant, setFounderInstant] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alertBox, setAlertBox] = useState<{ ok: boolean; title: string; list: string[] } | null>(null);
  const [tierDrafts, setTierDrafts] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "", verse_name: "", category: "OC" as CharacterItem["category"],
    claimed_tier: "", final_tier: "", dfns: "", dmg: "", speed: "", deskripsi: "",
    abilities_fisik: "", abilities_elemen: "", abilities_hax: "", bukti_teks: "",
  });

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    if (searchParams.get("create") === "1") {
      setFounderInstant(true);
      setShowForm(true);
    }
  }, [searchParams]);

  async function loadData() {
    const sb = getSupabase();
    if (!sb) { setLoading(false); return; }
    const { data: s } = await sb.auth.getSession();
    const u = s.session?.user;
    setFounder(isFounderUser(u));

    if (u) {
      const { data: p } = await sb.from("profiles").select("id, username, account_type, coins, is_banned").eq("id", u.id).maybeSingle();
      if (p) {
        setProfile(p as Profile);
      } else {
        const prov = u.app_metadata?.provider || "email";
        const uname = u.user_metadata?.username || u.user_metadata?.full_name || u.email?.split("@")[0] || "pengaju";
        setProfile({ id: u.id, username: uname, account_type: prov === "google" ? "google" : "fiksiwiki", coins: prov === "google" ? 3 : 0, is_banned: false });
      }
      const { data: v } = await sb.from("character_votes").select("character_id, vote_value").eq("voter_id", u.id);
      if (v) {
        const m: Record<string, number> = {};
        v.forEach((x) => { m[x.character_id] = x.vote_value; });
        setVotes(m);
      }
    }

    const { data: pv } = await sb.from("verses").select("*").eq("submission_status", "PENDING_FOUNDER").order("created_at", { ascending: false });
    if (pv) setPendingVerses(pv);
    const { data: c } = await sb.from("characters").select("*").order("created_at", { ascending: false });
    if (c) setChars(c as CharacterItem[]);

    const { data: allProf } = await sb.from("profiles").select("id, is_banned");
    if (allProf) {
      const bm: Record<string, boolean> = {};
      allProf.forEach((pr) => { bm[pr.id] = Boolean(pr.is_banned); });
      setBannedMap(bm);
    }
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  const pendingChars = useMemo(() => chars.filter((c: any) => c.submission_status === "PENDING_FOUNDER") as unknown as FullCharacterItem[], [chars]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chars.filter((c: any) => {
      if (c.submission_status === "PENDING_FOUNDER") return false;
      const okCat = catFilter === "Semua" || c.category === catFilter;
      const okQ = !q || c.name.toLowerCase().includes(q) || c.verse_name.toLowerCase().includes(q) || c.claimed_tier.toLowerCase().includes(q) || (c.final_tier || "").toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [chars, catFilter, query]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    if (profile.is_banned && !founder) {
      return setAlertBox({ ok: false, title: "Akun Dibekukan", list: ["Akun Anda sedang dalam status ban karena pelanggaran tata tertib."] });
    }
    const isGoogle = profile.account_type === "google" || profile.account_type === "gmail";
    if (!isGoogle && !founder) return;

    const bypassAudit = founder && founderInstant;
    const cost = bypassAudit ? 0 : COST_MAP[form.category];
    if (!bypassAudit && profile.coins < cost) {
      return setAlertBox({ ok: false, title: "Koin Kurang", list: [`Butuh ${cost} koin (saldo: ${profile.coins}).`] });
    }

    setBusy(true);
    setAlertBox(null);
    try {
      let summaryObj = {};
      let feedbackMsg = "Diterbitkan langsung oleh Founder.";

      if (!bypassAudit) {
        const res = await fetch("/api/audit", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
        });
        const audit = await res.json();
        if (!res.ok || audit.error) {
          setBusy(false);
          return setAlertBox({ ok: false, title: "Audit Gagal", list: [audit.error || "Server AI sibuk."] });
        }
        if (audit.status === "DITOLAK") {
          setBusy(false);
          return setAlertBox({
            ok: false, title: "Ditolak Audit VS-AFOCS (Koin Aman)",
            list: audit.pelanggaran_ditemukan?.length ? audit.pelanggaran_ditemukan : [audit.feedback_untuk_user],
          });
        }
        summaryObj = audit.ringkasan_untuk_admin || {};
        feedbackMsg = audit.feedback_untuk_user || "Lolos audit awal.";
      }

      const sb = getSupabase();
      if (!sb) throw new Error("Supabase offline.");
      const lines = form.bukti_teks.split("\n").map((l) => l.trim()).filter(Boolean).length;
      const reward = bypassAudit ? 0 : Math.min(6, Math.max(1, lines));

      const { error: insErr } = await sb.from("characters").insert({
        author_id: profile.id, author_username: profile.username,
        name: form.name.trim(), verse_name: form.verse_name.trim(),
        category: form.category, claimed_tier: form.claimed_tier.trim(),
        final_tier: bypassAudit && form.final_tier.trim() ? form.final_tier.trim() : null,
        dfns: form.dfns.trim(), dmg: form.dmg.trim(), speed: form.speed.trim(),
        deskripsi: form.deskripsi.trim(), abilities_fisik: form.abilities_fisik.trim(),
        abilities_elemen: form.abilities_elemen.trim(), abilities_hax: form.abilities_hax.trim(),
        bukti_teks: form.bukti_teks.trim(), ai_summary: summaryObj,
        coin_cost: Math.max(1, cost), coin_reward: reward,
        community_status: bypassAudit ? "community_verified" : "ai_audited",
      });
      if (insErr) throw new Error(insErr.message);

      if (!bypassAudit) {
        const newCoins = profile.coins - cost + reward;
        await sb.from("profiles").update({ coins: newCoins }).eq("id", profile.id);
        setProfile({ ...profile, coins: newCoins });
      }
      setAlertBox({ ok: true, title: bypassAudit ? "Profil Resmi Founder Diterbitkan!" : `Terbit! (-${cost} Biaya, +${reward} Reward)`, list: [feedbackMsg] });
      setForm({ name: "", verse_name: "", category: "OC", claimed_tier: "", final_tier: "", dfns: "", dmg: "", speed: "", deskripsi: "", abilities_fisik: "", abilities_elemen: "", abilities_hax: "", bukti_teks: "" });
      setShowForm(false);
      await loadData();
    } catch (err: unknown) {
      setAlertBox({ ok: false, title: "Error", list: [err instanceof Error ? err.message : "Gagal menyimpan."] });
    } finally {
      setBusy(false);
    }
  }

  async function onVote(charId: string, val: 1 | -1) {
    if (!profile || profile.is_banned) return;
    if (profile.account_type !== "fiksiwiki" && !founder) return;
    const sb = getSupabase();
    if (!sb || (votes[charId] || 0) === val) return;
    const { error } = await sb.from("character_votes").upsert(
      { character_id: charId, voter_id: profile.id, vote_value: val },
      { onConflict: "character_id,voter_id" }
    );
    if (!error) {
      setVotes((p) => ({ ...p, [charId]: val }));
      await loadData();
    }
  }

  async function onSetFinalTier(charId: string) {
    if (!founder) return;
    const sb = getSupabase();
    const val = (tierDrafts[charId] || "").trim();
    if (!sb || !val) return;
    await sb.from("characters").update({ final_tier: val, community_status: "community_verified" }).eq("id", charId);
    await loadData();
  }

  async function onDeleteChar(charId: string) {
    if (!founder) return;
    const sb = getSupabase();
    if (!sb) return;
    await sb.from("characters").delete().eq("id", charId);
    await loadData();
  }

  async function onToggleBan(userId: string, currentBan: boolean) {
    if (!founder) return;
    const sb = getSupabase();
    if (!sb) return;
    await sb.from("profiles").update({ is_banned: !currentBan }).eq("id", userId);
    await loadData();
  }

  const canSubmit = Boolean(profile && !profile.is_banned && (profile.account_type === "google" || profile.account_type === "gmail" || founder));
  const canVote = Boolean(profile && !profile.is_banned && (profile.account_type === "fiksiwiki" || founder));

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-8">
      <div className="w-full max-w-2xl mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/55 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Beranda</Link>
          <span>I. CHARACTER ARCHIVE</span>
          {profile ? (
            <span className="text-[#EAE8E3]">
              @{profile.username}{founder && <span className="text-emerald-300 font-bold">(Founder)</span>}{" "}
              {(profile.account_type === "google" || profile.account_type === "gmail") ? `(${profile.coins} Koin)` : ""}
            </span>
          ) : (
            <Link href="/auth" className="underline hover:text-white">Masuk</Link>
          )}
        </nav>

        <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <EditableText textKey="char_page_title" fallback="Arsip Karakter" as="h1" className="font-serif text-2xl font-bold" />
            <EditableText textKey="char_page_sub" fallback="Audit bukti otomatis VS-AFOCS & validasi peer-review komunitas." as="p" className="text-xs font-mono text-[#EAE8E3]/55 mt-1" />
          </div>
          
        </header>

        {alertBox && (
          <div className={`mb-6 p-4 border font-mono text-xs ${alertBox.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200" : "border-red-500/40 bg-red-500/10 text-red-200"}`}>
            <p className="font-bold mb-2">{alertBox.title}</p>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">{alertBox.list.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}

        {showForm && canSubmit && (
          <form onSubmit={onSubmit} className="mb-8 p-4 border border-[#333333] bg-[#111111] space-y-3 text-xs">
            <div className="flex justify-between border-b border-[#262626] pb-2">
              <span className="font-serif font-bold text-sm">{founderInstant ? "★ Buat Profil Karakter Resmi (Tanpa Koin)" : "Form Pengajuan Karakter"}</span>
              <div className="flex items-center gap-3">
                {!founderInstant && <span className="font-mono text-[11px] text-emerald-300">Biaya: {COST_MAP[form.category]} Koin</span>}
                <button
                  type="button"
                  aria-label="Tutup"
                  onClick={() => {
                    setShowForm(false);
                    setFounderInstant(false);
                    if (typeof window !== "undefined") window.history.replaceState(null, "", "/characters");
                  }}
                  className="text-zinc-400 hover:text-white text-base leading-none"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" required placeholder="Nama Karakter *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
              <input type="text" required placeholder="Asal Verse / Seri *" value={form.verse_name} onChange={(e) => setForm({ ...form, verse_name: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CharacterItem["category"] })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2">
                <option value="OC">OC (3 Koin)</option>
                <option value="Story">Story (2 Koin)</option>
                <option value="Non-Story">Non-Story (2 Koin)</option>
                <option value="Populer">Populer (1 Koin)</option>
                <option value="Parodi">Parodi (1 Koin)</option>
              </select>
              <input type="text" required placeholder="Klaim Tier (Contoh: Tier 6²o (U)) *" value={form.claimed_tier} onChange={(e) => setForm({ ...form, claimed_tier: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            </div>
            {founderInstant && (
              <input type="text" placeholder="Tier Final Resmi VS-AFOCS (Opsional)" value={form.final_tier} onChange={(e) => setForm({ ...form, final_tier: e.target.value })} className="w-full bg-[#0A0A0A] border border-emerald-500/40 px-3 py-2 text-emerald-200" />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required placeholder="DFNS *" value={form.dfns} onChange={(e) => setForm({ ...form, dfns: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
              <input type="text" required placeholder="DMG *" value={form.dmg} onChange={(e) => setForm({ ...form, dmg: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
              <input type="text" required placeholder="Speed (S) *" value={form.speed} onChange={(e) => setForm({ ...form, speed: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            </div>
            <textarea required rows={2} placeholder="Deskripsi Ringkas *" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <textarea rows={2} placeholder="Abilities: Fisik" value={form.abilities_fisik} onChange={(e) => setForm({ ...form, abilities_fisik: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
              <textarea rows={2} placeholder="Abilities: Elemen" value={form.abilities_elemen} onChange={(e) => setForm({ ...form, abilities_elemen: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
              <textarea rows={2} placeholder="Abilities: Hax & Syarat (o)" value={form.abilities_hax} onChange={(e) => setForm({ ...form, abilities_hax: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            </div>
            <textarea required rows={3} placeholder="Bukti / Feats Eksplisit (1 baris = 1 bukti) *" value={form.bukti_teks} onChange={(e) => setForm({ ...form, bukti_teks: e.target.value })} className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2" />
            <button type="submit" disabled={busy} className="w-full py-3 bg-emerald-600 text-white font-mono font-bold hover:bg-white">
              {busy ? "Memproses..." : founderInstant ? "Terbitkan Profil Resmi" : `Audit & Terbitkan (-${COST_MAP[form.category]} Koin)`}
            </button>
          </form>
        )}

        <div className="mb-5 space-y-3">
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama karakter, verse, atau tier..." className="w-full bg-[#111111] border border-[#262626] px-3.5 py-2.5 text-xs font-mono" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
              <button key={cat} type="button" onClick={() => setCatFilter(cat)} className={`px-3 py-1.5 text-[11px] font-mono border ${catFilter === cat ? "bg-emerald-600 text-white border-[#EAE8E3] font-bold" : "bg-[#111111] text-[#EAE8E3]/65 border-[#262626]"}`}>
                {cat}
              </button>
            ))}
            </div>
          </div>
          {canSubmit && (
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={() => { setHubOpen(true); setAlertBox(null); }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold rounded shadow"
              >
                ± Form
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <p className="py-12 text-center font-mono text-xs text-[#EAE8E3]/50">Memuat arsip...</p>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center border border-[#262626] bg-[#111111] font-mono text-xs text-[#EAE8E3]/50">Belum ada karakter yang sesuai filter.</div>
        ) : (
            <div className="space-y-4">
            {filtered.map((c) => {
              const isOpen = openId === c.id;
              const myV = votes[c.id] || 0;
              const authorBanned = bannedMap[c.author_id] || false;
              const stLabel = c.final_tier ? "TIER FINAL RESMI" : c.community_status === "community_verified" ? "TERVALIDASI KOMUNITAS" : c.community_status === "needs_revision" ? "PERLU REVISI" : "TERAUDIT AI";
              const stClass = c.final_tier || c.community_status === "community_verified" ? "border-emerald-500/40 text-emerald-300" : c.community_status === "needs_revision" ? "border-red-500/40 text-red-300" : "border-emerald-500/40 text-emerald-300";

              return (
                <article key={c.id} className="p-4 border border-[#262626] bg-[#111111]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-[#1A1A1A] border border-[#333333]">{c.category}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-mono border ${stClass}`}>{stLabel}</span>
                      </div>
                      <h2 className="font-serif text-lg font-bold">{c.name}</h2>
                      <p className="font-mono text-[11px] text-[#EAE8E3]/55">
                        Verse: {c.verse_name} • @{c.author_username} {authorBanned && <span className="text-red-400">[BANNED]</span>}
                      </p>
                      <div className="mt-1.5 space-y-0.5 font-mono text-xs">
                        {c.final_tier ? (
                          <>
                            <p className="font-bold text-emerald-300">Tier Final: {c.final_tier}</p>
                            <p className="text-[11px] text-[#EAE8E3]/45">Klaim Pengaju: {c.claimed_tier}</p>
                          </>
                        ) : (
                          <p className="font-bold text-emerald-300">{c.claimed_tier}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-center border border-[#262626] bg-[#0A0A0A] px-2.5 py-1.5">
                      <button type="button" disabled={!canVote} onClick={() => onVote(c.id, 1)} className={`text-xs font-mono ${myV === 1 ? "text-emerald-400 font-bold" : canVote ? "text-[#EAE8E3]/60 hover:text-white" : "text-[#EAE8E3]/20"}`}>▲</button>
                      <span className="font-mono text-xs font-bold my-0.5">{c.vote_score}</span>
                      <button type="button" disabled={!canVote} onClick={() => onVote(c.id, -1)} className={`text-xs font-mono ${myV === -1 ? "text-red-400 font-bold" : canVote ? "text-[#EAE8E3]/60 hover:text-white" : "text-[#EAE8E3]/20"}`}>▼</button>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-[#EAE8E3]/80 leading-relaxed">{c.deskripsi}</p>
                  {founder && (
                    <div className="mt-3 p-2.5 border border-emerald-500/30 bg-emerald-500/5 space-y-2 text-[11px] font-mono">
                      <div className="flex gap-2">
                        <input type="text" placeholder={c.final_tier || "Tetapkan Tier Final resmi..."} value={tierDrafts[c.id] || ""} onChange={(e) => setTierDrafts({ ...tierDrafts, [c.id]: e.target.value })} className="flex-1 bg-[#0A0A0A] border border-[#333333] px-2 py-1 text-[#EAE8E3]" />
                        <button type="button" onClick={() => onSetFinalTier(c.id)} className="px-2.5 py-1 bg-emerald-400 text-[#0A0A0A] font-bold">Set Tier</button>
                      </div>
                      <div className="flex gap-3 pt-1">
                        <button type="button" onClick={() => onToggleBan(c.author_id, authorBanned)} className="text-emerald-300 underline">{authorBanned ? "Cabut Ban User" : "Ban Pengaju"}</button>
                        <button type="button" onClick={() => onDeleteChar(c.id)} className="text-red-400 underline">Hapus Profil</button>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 pt-2.5 border-t border-[#262626] flex justify-between text-[11px] font-mono text-[#EAE8E3]/50">
                    <span>Biaya: {c.coin_cost} • Reward: +{c.coin_reward}</span>
                    <div className="flex items-center gap-3"><button type="button" onClick={() => setSelectedChar(c as unknown as FullCharacterItem)} className="text-emerald-300 font-bold hover:underline">Buka Profil Lengkap ↗</button><button type="button" onClick={() => setOpenId(isOpen ? null : c.id)} className="text-[#EAE8E3] underline">{isOpen ? "Tutup ▲" : "Telemetri ▼"}</button></div>
                  </div>

                  {isOpen && (
                    <div className="mt-3 pt-3 border-t border-[#262626] space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                        <div className="p-2 bg-[#0A0A0A] border border-[#262626]"><span className="text-[#EAE8E3]/45 block">DFNS</span>{c.dfns}</div>
                        <div className="p-2 bg-[#0A0A0A] border border-[#262626]"><span className="text-[#EAE8E3]/45 block">DMG</span>{c.dmg}</div>
                        <div className="p-2 bg-[#0A0A0A] border border-[#262626]"><span className="text-[#EAE8E3]/45 block">SPEED</span>{c.speed}</div>
                      </div>
                      <div className="p-2.5 bg-[#0A0A0A] border border-[#262626]">
                        <span className="font-mono text-[10px] text-[#EAE8E3]/45 block mb-1">Bukti / Feats:</span>
                        <pre className="whitespace-pre-wrap font-sans text-xs text-[#EAE8E3]/85">{c.bukti_teks}</pre>
                      </div>
                      {c.ai_summary?.intisari_kekuatan && (
                        <div className="p-2.5 bg-[#0A0A0A] border border-emerald-500/20 text-[11px] text-[#EAE8E3]/75">
                          <span className="font-mono text-emerald-300/80 block mb-1">Ringkasan Audit AI:</span>
                          <p>{c.ai_summary.intisari_kekuatan}</p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
      <SubmissionHubModal isOpen={hubOpen} onClose={() => setHubOpen(false)} currentUser={profile ? { id: profile.id, username: profile.username } : null} defaultTab="character" onSuccess={loadData} />
      <CharacterDetailModal character={selectedChar} onClose={() => setSelectedChar(null)} />
      <FounderQueueModal isOpen={queueOpen} onClose={() => setQueueOpen(false)} pendingChars={pendingChars} pendingVerses={pendingVerses} onRefresh={loadData} onInspectChar={(c) => setSelectedChar(c)} onOpenCreateProfile={() => { setFounderInstant(true); setShowForm(true); }} />
    </main>
  );
}

export default function CharactersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] p-8 font-mono text-xs">Memuat...</div>}>
      <CharactersContent />
    </Suspense>
  );
}
