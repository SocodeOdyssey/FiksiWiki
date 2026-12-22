"use client";

import React, { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export interface FullCharacterItem {
  id: string;
  author_id: string;
  author_username: string;
  name: string;
  verse_name: string;
  category: string;
  claimed_tier: string;
  final_tier?: string | null;
  image_url?: string | null;
  profile_img?: string | null;
  submitter_social?: string | null;
  dfns: string;
  dmg: string;
  speed: string;
  deskripsi: string;
  abilities_fisik: string;
  abilities_elemen: string;
  abilities_hax: string;
  bukti_teks: string;
  equipment_standar?: string | null;
  equipment_situasional?: string | null;
  equipment_wajib?: string | null;
  jangkauan?: string | null;
  kelemahan?: string | null;
  catatan_tambahan?: string | null;
  visual_proofs?: { claim: string; media_url?: string }[] | null;
  interview_transcript?: { role: string; content: string }[] | null;
  interview_summary?: {
    standar?: Record<string, string>;
    duel?: Record<string, string>;
  } | null;
  ai_admin_notes?: {
    intisari_kekuatan?: string;
    audit_hax_dan_syarat?: string;
    catatan_margin_atau_metafora?: string;
    rekomendasi_tier_admin?: string;
  } | null;
  ai_summary?: any;
  submission_status?: string;
  interview_note?: string | null;
  invite_code?: string | null;
  voting_ends_at?: string | null;
  vote_score?: number;
}

// Helper 1: Memecah teks panjang menjadi paragraf pendek otomatis (jarak vertikal nyaman di mata)
function formatAutoParagraphs(text: string, maxChars = 240): string[] {
  if (!text) return [];
  const rawParagraphs = text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const result: string[] = [];

  for (const para of rawParagraphs) {
    if (para.length <= maxChars) {
      result.push(para);
    } else {
      const sentences = para.match(/[^.!?]+[.!?]+|\s*[^.!?]+$/g) || [para];
      let currentChunk = "";
      for (const sentence of sentences) {
        if ((currentChunk + sentence).length > maxChars && currentChunk.length > 0) {
          result.push(currentChunk.trim());
          currentChunk = sentence;
        } else {
          currentChunk += sentence;
        }
      }
      if (currentChunk.trim()) result.push(currentChunk.trim());
    }
  }
  return result;
}

// Helper 2: Stabilo otomatis kata rawan NLF / Metrik Fisika untuk Moderator
const RED_FLAG_REGEX = /(tak terbatas|kebal segalanya|mutlak|auto menang|instant kill|tidak bisa mati|maha kuasa|joule|mach|km\/jam|ton|4d|5d|11d|aleph|kardinal)/gi;

function renderHighlightedText(text: string) {
  const parts = text.split(RED_FLAG_REGEX);
  return parts.map((part, i) =>
    RED_FLAG_REGEX.test(part) ? (
      <mark key={i} className="bg-red-500/30 text-red-200 px-1 rounded font-semibold">
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export function CharacterDetailModal({
  character,
  onClose,
}: {
  character: FullCharacterItem | null;
  onClose: () => void;
}) {
  const [showTranscript, setShowTranscript] = useState(false);
  if (!character) return null;

  const displayTier = character.final_tier || character.claimed_tier || "Belum Ditetapkan";
  const avatarSrc = character.profile_img || character.image_url;
  const duel = character.interview_summary?.duel;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
            Arsip Profil Karakter • VS-AFOCS
          </span>
          <button onClick={onClose} aria-label="Tutup" className="text-zinc-400 hover:text-white text-lg leading-none p-1">✕</button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={character.name}
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl object-cover border border-zinc-700 shrink-0 mx-auto sm:mx-0"
            />
          ) : (
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl bg-zinc-800 flex items-center justify-center text-xs text-zinc-500 shrink-0 mx-auto sm:mx-0">
              No Image
            </div>
          )}
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500 text-white">
                {displayTier}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-zinc-800 border border-zinc-700 text-zinc-300">
                {character.category}
              </span>
              {character.submission_status === "VOTING_72H" && (
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-950 border border-amber-700 text-amber-300">
                  ⏳ ANALISIS VOTER 72 JAM
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{character.name}</h2>
            <p className="text-xs text-zinc-400">
              Verse: <span className="text-zinc-200 font-semibold">{character.verse_name}</span> • Pengaju:{" "}
              <span className="text-emerald-300">{character.submitter_social || character.author_username}</span>
            </p>
            <div className="text-xs sm:text-sm text-zinc-300 leading-relaxed pt-2 border-t border-zinc-800/80 space-y-3 text-left">
              {formatAutoParagraphs(character.deskripsi, 240).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] font-bold uppercase text-zinc-500">DFNS (Ketahanan)</div>
            <div className="text-xs sm:text-sm font-semibold text-zinc-100 mt-1">{character.dfns}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] font-bold uppercase text-zinc-500">DMG (Daya Hancur)</div>
            <div className="text-xs sm:text-sm font-semibold text-zinc-100 mt-1">{character.dmg}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] font-bold uppercase text-zinc-500">S (Kecepatan)</div>
            <div className="text-xs sm:text-sm font-semibold text-zinc-100 mt-1">{character.speed}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] font-bold uppercase text-zinc-500">Jangkauan</div>
            <div className="text-xs sm:text-sm font-semibold text-zinc-100 mt-1">{character.jangkauan || "-"}</div>
          </div>
        </div>

        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <h3 className="text-sm font-bold text-emerald-400">Powers &amp; Abilities (Bab V)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Kemampuan Utama</div>
              <p className="text-zinc-400 whitespace-pre-line">{character.abilities_fisik || "-"}</p>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Elemen &amp; Energi</div>
              <p className="text-zinc-400 whitespace-pre-line">{character.abilities_elemen || "-"}</p>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Hax &amp; Resistensi</div>
              <p className="text-zinc-400 whitespace-pre-line">{character.abilities_hax || "-"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800">
              <span className="text-zinc-500 block">Senjata Standar:</span>
              <span className="text-zinc-200">{character.equipment_standar || "-"}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800">
              <span className="text-zinc-500 block">Situasional (Pemicu o):</span>
              <span className="text-zinc-200">{character.equipment_situasional || "-"}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800">
              <span className="text-zinc-500 block">Perlengkapan Wajib:</span>
              <span className="text-zinc-200">{character.equipment_wajib || "-"}</span>
            </div>
          </div>

          {character.kelemahan && (
            <div className="p-3 rounded-xl bg-red-950/25 border border-red-900/50 text-xs">
              <span className="font-bold text-red-300">Kelemahan &amp; Batasan: </span>
              <span className="text-zinc-300">{character.kelemahan}</span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 border-t border-zinc-800 pt-4">
          <h3 className="text-sm font-bold text-emerald-400">Bukti / Feats Eksplisit</h3>
          {character.visual_proofs && character.visual_proofs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {character.visual_proofs.map((vp, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2">
                  {vp.media_url && (
                    <img
                      src={vp.media_url}
                      alt={"Bukti " + (idx + 1)}
                      className="w-full max-h-48 object-cover rounded-lg border border-zinc-700"
                    />
                  )}
                  <p className="text-xs text-zinc-200 leading-relaxed">{vp.claim}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-300 whitespace-pre-line">{character.bukti_teks || "-"}</p>
          )}
        </div>

        {(duel || (character.interview_transcript && character.interview_transcript.length > 0)) && (
          <div className="space-y-3 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-400">⚔️ Karakteristik Bertarung &amp; Arsip Kurator</h3>
              {character.interview_transcript && character.interview_transcript.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-800 text-emerald-300"
                >
                  {showTranscript ? "Sembunyikan Transkrip" : "Lihat Tanya-Jawab Lengkap"}
                </button>
              )}
            </div>
            {showTranscript && character.interview_transcript && (
              <div className="space-y-2 p-3 rounded-xl bg-zinc-900 border border-zinc-800 max-h-64 overflow-y-auto">
                {character.interview_transcript.map((t, i) => (
                  <div key={i} className="text-xs border-b border-zinc-800/70 pb-2 last:border-0">
                    <span className="font-bold text-emerald-400 uppercase text-[10px]">
                      {t.role === "assistant" ? "AI Kurator:" : "Kreator:"}
                    </span>
                    <p className="text-zinc-300 whitespace-pre-line mt-0.5">{t.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function FounderQueueModal({
  isOpen,
  onClose,
  pendingChars,
  votingChars = [],
  pendingVerses,
  isFounder = false,
  onRefresh,
  onInspectChar,
  onOpenCreateProfile,
}: {
  isOpen: boolean;
  onClose: () => void;
  pendingChars: FullCharacterItem[];
  votingChars?: FullCharacterItem[];
  pendingVerses: any[];
  isFounder?: boolean;
  onRefresh: () => void;
  onInspectChar: (c: FullCharacterItem) => void;
  onOpenCreateProfile?: () => void;
}) {
  const [tierInputs, setTierInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!isOpen) return null;

  // 1. Kirim pesan wawancara / revisi plothole
  const handleSendInterview = async (char: FullCharacterItem) => {
    const note = (noteInputs[char.id] ?? char.interview_note ?? "").trim();
    if (!note) return alert("Tulis pertanyaan wawancara atau catatan plothole terlebih dahulu.");
    setBusyId(char.id);
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase
      .from("characters")
      .update({
        submission_status: "INTERVIEW",
        interview_note: note,
      })
      .eq("id", char.id);
    setBusyId(null);
    if (error) alert(error.message);
    else {
      alert("Catatan wawancara terkirim ke pengaju!");
      onRefresh();
    }
  };

  const handleCloseInterview = async (char: FullCharacterItem) => {
    if (!confirm("Tutup sesi wawancara ini tanpa menerbitkan kode?")) return;
    setBusyId(char.id);
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase
      .from("characters")
      .update({ submission_status: "PENDING_FOUNDER" })
      .eq("id", char.id);
    setBusyId(null);
    onRefresh();
  };

  // 2. Terbitkan Kode Khusus (Token Kertas Kosong)
  const handleIssueCode = async (char: FullCharacterItem) => {
    const randomCode = "FVSW-" + Math.random().toString(36).substring(2, 6).toUpperCase();
    setBusyId(char.id);
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase
      .from("characters")
      .update({
        submission_status: "CODE_ISSUED",
        invite_code: randomCode,
      })
      .eq("id", char.id);
    setBusyId(null);
    if (error) alert(error.message);
    else {
      alert("Kode Khusus diterbitkan: " + randomCode + "\nPengaju sekarang bisa membuka form profil lengkap.");
      onRefresh();
    }
  };

  // 3. Ketok Palu Final (Setelah Voting 72 Jam -> Pajangan Utama)
  const handleApproveChar = async (char: FullCharacterItem) => {
    const finalTier = (tierInputs[char.id] || "").trim();
    if (!finalTier) return alert("Isi Tier Final terlebih dahulu (contoh: Tier 6²o (U))");
    setBusyId(char.id);
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase
      .from("characters")
      .update({
        final_tier: finalTier,
        claimed_tier: finalTier,
        submission_status: "APPROVED",
      })
      .eq("id", char.id);
    setBusyId(null);
    if (error) alert(error.message);
    else onRefresh();
  };

  const handleRejectChar = async (id: string) => {
    if (!confirm("Tolak & hapus draf pengajuan ini?")) return;
    setBusyId(id);
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.from("characters").delete().eq("id", id);
    setBusyId(null);
    onRefresh();
  };

  const handleApproveVerse = async (id: string) => {
    setBusyId(id);
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.from("verses").update({ submission_status: "APPROVED" }).eq("id", id);
    setBusyId(null);
    onRefresh();
  };

  const handleRejectVerse = async (id: string) => {
    if (!confirm("Tolak & hapus pengajuan Verse ini?")) return;
    setBusyId(id);
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.from("verses").delete().eq("id", id);
    setBusyId(null);
    onRefresh();
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100 space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-400">
              {isFounder ? "★ Ruang Moderasi Founder & Moderator" : "◈ Ruang Kerja Moderator"}
            </h2>
            <p className="text-xs text-zinc-400">
              Antrean Konsep ({pendingChars.length}/3) • Analisis Voter 72 Jam ({votingChars.length}) • Verse ({pendingVerses.length})
            </p>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="text-zinc-400 hover:text-white text-lg leading-none p-1">✕</button>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            1. Antrean Pengajuan Konsep &amp; Wawancara ({pendingChars.length}/3)
          </h3>
          {pendingChars.length === 0 ? (
            <p className="text-xs text-zinc-500 p-3 rounded-xl bg-zinc-900/50">Tidak ada antrean pengajuan baru saat ini.</p>
          ) : (
            pendingChars.map((c) => {
              const paragraphs = formatAutoParagraphs(c.deskripsi, 240);
              return (
                <div key={c.id} className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-zinc-800 pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{c.name}</span>
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-zinc-800 border border-zinc-700 rounded text-zinc-300">
                          {c.category}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-amber-950/60 border border-amber-700/50 rounded text-amber-300">
                          {c.submission_status === "INTERVIEW" ? "WAWANCARA" : "BARU MASUK"}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-1">
                        Verse: <b className="text-zinc-200">{c.verse_name}</b> • Pengaju: <span className="text-emerald-300">{c.submitter_social || c.author_username}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-zinc-200 bg-zinc-950/70 p-3.5 rounded-xl border border-zinc-800/80">
                    {paragraphs.map((para, idx) => (
                      <p key={idx} className="border-l-2 border-emerald-500/40 pl-3">
                        {renderHighlightedText(para)}
                      </p>
                    ))}
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="block text-[11px] font-semibold text-amber-300">
                      Catatan Wawancara / Pertanyaan Plothole (Jika perlu klarifikasi):
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Tulis pertanyaan plothole atau minta bukti tambahan..."
                      value={noteInputs[c.id] ?? c.interview_note ?? ""}
                      onChange={(e) => setNoteInputs({ ...noteInputs, [c.id]: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleIssueCode(c)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs"
                    >
                      ✓ Lolos &amp; Terbitkan Kode Khusus
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleSendInterview(c)}
                      className="px-3.5 py-2 rounded-lg bg-amber-600/80 hover:bg-amber-500 text-white font-semibold text-xs"
                    >
                      {c.submission_status === "INTERVIEW" ? "💬 Kirim Balasan Sesi" : "💬 Buka Sesi Wawancara"}
                    </button>
                    {c.submission_status === "INTERVIEW" && (
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleCloseInterview(c)}
                        className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs"
                      >
                        🔒 Tutup Sesi
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleRejectChar(c.id)}
                      className="px-3 py-2 rounded-lg bg-red-900/70 hover:bg-red-800 text-red-200 text-xs ml-auto"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {isFounder && (
          <div className="space-y-3 border-t border-zinc-800 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              2. Tahap Analisis Voter 72 Jam — Ketok Palu Tier ({votingChars.length})
            </h3>
            {votingChars.length === 0 ? (
              <p className="text-xs text-zinc-500 p-3 rounded-xl bg-zinc-900/50">Belum ada profil lengkap di ruang analisis voter.</p>
            ) : (
              votingChars.map((c) => {
                const avatarSrc = c.profile_img || c.image_url;
                const isDone72h = c.voting_ends_at ? new Date(c.voting_ends_at).getTime() <= Date.now() : false;
                return (
                  <div key={c.id} className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                    <div className="flex items-center gap-3">
                      {avatarSrc && (
                        <img src={avatarSrc} alt={c.name} className="w-12 h-12 rounded-lg object-cover border border-zinc-700" />
                      )}
                      <div className="flex-1">
                        <div className="font-bold text-sm text-white flex items-center gap-2">
                          {c.name}
                          <span className={"text-[10px] px-2 py-0.5 rounded font-mono " + (isDone72h ? "bg-emerald-950 text-emerald-300" : "bg-amber-950 text-amber-300")}>
                            {isDone72h ? "72 JAM TUNTAS" : "SEDANG DIVOTE"}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {c.verse_name} • Skor Voter: <b className="text-emerald-300">{c.vote_score || 0}</b>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectChar(c)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-300 font-semibold"
                      >
                        Tinjau Lengkap
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Ketik Tier Final Resmi (contoh: Tier 6²o (U))"
                        value={tierInputs[c.id] || ""}
                        onChange={(e) => setTierInputs({ ...tierInputs, [c.id]: e.target.value })}
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleApproveChar(c)}
                        className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs"
                      >
                        ✓ Tayangkan ke Pajangan Utama
                      </button>
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleRejectChar(c.id)}
                        className="px-3 py-2 rounded-lg bg-red-900/70 hover:bg-red-800 text-red-200 text-xs"
                      >
                        Tolak
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">3. Antrean Verse / Kosmologi</h3>
          {pendingVerses.length === 0 ? (
            <p className="text-xs text-zinc-500 p-3 rounded-xl bg-zinc-900/50">Tidak ada antrean Verse saat ini.</p>
          ) : (
            pendingVerses.map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-white">{v.name}</div>
                  <div className="text-[11px] text-zinc-400">Pengaju: {v.submitter_social || v.author_username}</div>
                  {v.hierarchy && <p className="text-xs text-zinc-300 mt-1">{v.hierarchy}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleApproveVerse(v.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectVerse(v.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-900/70 text-red-200 text-xs"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {isFounder && (
          <div className="flex justify-end pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenCreateProfile) onOpenCreateProfile();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
            >
              ★ Buat Profil Langsung (Founder)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
