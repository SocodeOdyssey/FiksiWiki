"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { isFounderUser } from "@/lib/founder";

interface VerseItem {
  id: string;
  name: string;
  submitter: string;
  hierarchy: string | null;
  characters_list: string;
  is_verified: boolean;
}

export default function VerseDirectory() {
  const [verses, setVerses] = useState<VerseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [founder, setFounder] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [submitter, setSubmitter] = useState("");
  const [hierarchy, setHierarchy] = useState("");
  const [charactersList, setCharactersList] = useState("");

  async function loadVerses() {
    const sb = getSupabase();
    if (!sb) { setLoading(false); return; }
    const { data: s } = await sb.auth.getSession();
    const u = s.session?.user ?? null;
    setUserId(u?.id ?? null);
    setFounder(isFounderUser(u));
    const { data } = await sb
      .from("verses")
      .select("*")
      .order("is_verified", { ascending: false })
      .order("created_at", { ascending: false });
    if (data) setVerses(data as VerseItem[]);
    setLoading(false);
  }

  useEffect(() => { loadVerses(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const sb = getSupabase();
    if (!sb || !userId) {
      setMsg("Silakan login terlebih dahulu di /auth untuk mengajukan Verse.");
      return;
    }
    if (!name.trim() || !submitter.trim() || !charactersList.trim()) {
      setMsg("Nama verse, nama pengaju, dan daftar tokoh wajib diisi.");
      return;
    }
    setSubmitting(true);
    const { error } = await sb.from("verses").insert({
      name: name.trim(),
      submitter: submitter.trim(),
      hierarchy: hierarchy.trim() || null,
      characters_list: charactersList.trim(),
      is_verified: founder,
      created_by: userId,
    });
    setSubmitting(false);
    if (error) { setMsg(`Gagal: ${error.message}`); return; }
    setName(""); setSubmitter(""); setHierarchy(""); setCharactersList("");
    setShowForm(false);
    setMsg(founder ? "Verse resmi berhasil dipublikasikan." : "Pengajuan Verse terkirim dan menunggu verifikasi Founder.");
    loadVerses();
  }

  async function toggleVerify(item: VerseItem) {
    const sb = getSupabase();
    if (!sb || !founder) return;
    await sb.from("verses").update({ is_verified: !item.is_verified }).eq("id", item.id);
    loadVerses();
  }

  async function deleteVerse(id: string) {
    const sb = getSupabase();
    if (!sb || !founder) return;
    await sb.from("verses").delete().eq("id", id);
    loadVerses();
  }

  return (
    <section>
      <div className="flex items-center justify-between border-b border-[#262626] pb-3 mb-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-white">Direktori Arsip Verse</h2>
          <p className="text-[11px] text-[#EAE8E3]/60">Pemetaan hierarki dunia karya (Bab VI.C)</p>
        </div>
        <button type="button" onClick={() => setShowForm(!showForm)} className="font-mono text-xs px-3 py-1.5 rounded bg-[#EAE8E3] text-[#0D0D0D] font-semibold">
          {showForm ? "Tutup" : founder ? "★ Tambah Verse" : "+ Ajukan Verse"}
        </button>
      </div>

      {msg && <div className="mb-4 p-3 rounded border border-amber-500/40 bg-amber-500/10 text-xs text-amber-200">{msg}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-md border border-[#333333] bg-[#141414] space-y-3 text-xs">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Verse *" className="w-full bg-[#0D0D0D] border border-[#2E2E2E] rounded px-3 py-2 text-[#EAE8E3]" />
          <input type="text" value={submitter} onChange={(e) => setSubmitter(e.target.value)} placeholder="Nama Pengaju / Medsos Relevan (Non-WA) *" className="w-full bg-[#0D0D0D] border border-[#2E2E2E] rounded px-3 py-2 text-[#EAE8E3]" />
          <input type="text" value={hierarchy} onChange={(e) => setHierarchy(e.target.value)} placeholder="Hierarki Eksistensi (Opsional)" className="w-full bg-[#0D0D0D] border border-[#2E2E2E] rounded px-3 py-2 text-[#EAE8E3]" />
          <input type="text" value={charactersList} onChange={(e) => setCharactersList(e.target.value)} placeholder="Tokoh-tokoh (pisahkan koma) *" className="w-full bg-[#0D0D0D] border border-[#2E2E2E] rounded px-3 py-2 text-[#EAE8E3]" />
          <button type="submit" disabled={submitting} className="w-full py-2.5 rounded bg-[#DC2626] text-white font-mono text-xs font-semibold">
            {submitting ? "Menyimpan..." : "Kirim Arsip Verse"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-xs font-mono text-[#EAE8E3]/50 py-6 text-center">Memuat arsip verse...</p>
      ) : verses.length === 0 ? (
        <div className="border border-dashed border-[#2A2A2A] rounded-md p-6 text-center text-xs text-[#EAE8E3]/55">
          Belum ada arsip Verse terdaftar.
        </div>
      ) : (
        <div className="space-y-3">
          {verses.map((v) => (
            <article key={v.id} className="p-4 rounded-md border border-[#262626] bg-[#111111]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-base font-bold text-white">{v.name}</h3>
                  <p className="font-mono text-[11px] text-[#EAE8E3]/55">Pengaju: {v.submitter} • {v.is_verified ? "TERVERIFIKASI" : "MENUNGGU AUDIT"}</p>
                </div>
                <Link href={`/characters?q=${encodeURIComponent(v.name)}`} className="font-mono text-[11px] text-amber-300 underline shrink-0">
                  Karakter →
                </Link>
              </div>
              {v.hierarchy && <p className="mt-2.5 p-2 rounded bg-[#0A0A0A] border border-[#222222] font-mono text-[11px] text-[#EAE8E3]/85">HIERARKI: {v.hierarchy}</p>}
              <p className="mt-2 text-xs text-[#EAE8E3]/75">TOKOH: {v.characters_list}</p>
              {founder && (
                <div className="mt-3 pt-2 border-t border-[#222222] flex gap-2 font-mono text-[11px]">
                  <button type="button" onClick={() => toggleVerify(v)} className="px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-300 border border-emerald-500/30">
                    {v.is_verified ? "Batalkan Verifikasi" : "✓ Verifikasi"}
                  </button>
                  <button type="button" onClick={() => deleteVerse(v.id)} className="px-2.5 py-1 rounded bg-red-600/20 text-red-300 border border-red-500/30">
                    Hapus
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
