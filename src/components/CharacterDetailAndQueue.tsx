"use client";

import { useState } from "react";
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
  const standar = character.interview_summary?.standar;
  const duel = character.interview_summary?.duel;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
            Arsip Profil Karakter • VS-AFOCS
          </span>
          <button
            onClick={onClose}
            className="text-xs px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:text-white text-zinc-400"
          >
            Tutup ✕
          </button>
        </div>

        {/* Infobox Header: Foto + Tier Final + Identitas */}
        <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          {character.image_url ? (
            <img
              src={character.image_url}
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
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-950 border border-emerald-700 text-emerald-300">
                ✓ TERAUDIT AI
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{character.name}</h2>
            <p className="text-xs text-zinc-400">
              Verse: <span className="text-zinc-200 font-semibold">{character.verse_name}</span> • Pengaju:{" "}
              <span className="text-emerald-300">{character.submitter_social || character.author_username}</span>
            </p>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed pt-1 border-t border-zinc-800/80">
              {character.deskripsi}
            </p>
          </div>
        </div>

        {/* Telemetri Objek (Bab III.B) */}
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

        {/* Powers & Abilities + Perlengkapan + Kelemahan */}
        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <h3 className="text-sm font-bold text-emerald-400">Powers & Abilities (Bab V)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Fisik & Teknis</div>
              <p className="text-zinc-400 whitespace-pre-line">{character.abilities_fisik || "-"}</p>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Elemen & Energi</div>
              <p className="text-zinc-400 whitespace-pre-line">{character.abilities_elemen || "-"}</p>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="font-bold text-zinc-300 mb-1">Hax & Resistensi</div>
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
              <span className="font-bold text-red-300">Kelemahan & Batasan: </span>
              <span className="text-zinc-300">{character.kelemahan}</span>
            </div>
          )}
        </div>

        {/* Bukti Visual (Klaim + Media) */}
        <div className="space-y-2.5 border-t border-zinc-800 pt-4">
          <h3 className="text-sm font-bold text-emerald-400">Bukti / Feats Eksplisit</h3>
          {character.visual_proofs && character.visual_proofs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {character.visual_proofs.map((vp, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2">
                  {vp.media_url && (
                    <img
                      src={vp.media_url}
                      alt={`Bukti ${idx + 1}`}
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

        {/* Hasil Wawancara AI Kurator (# Standar & # Untuk Duel) */}
        {(standar || duel || (character.interview_transcript && character.interview_transcript.length > 0)) && (
          <div className="space-y-3 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-400">🎙️ Arsip Wawancara AI Kurator (# Standar & # Untuk Duel)</h3>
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

            {duel && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <b className="text-zinc-300">Sifat Karakter:</b> <span className="text-zinc-400">{duel.sifat_karakter || "-"}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <b className="text-zinc-300">Pola Pikir:</b> <span className="text-zinc-400">{duel.pola_pikir || "-"}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <b className="text-zinc-300">Strategi Rutin:</b> <span className="text-zinc-400">{duel.strategi_sering || "-"}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <b className="text-zinc-300">Strategi 1x Pakai:</b> <span className="text-zinc-400">{duel.strategi_1x || "-"}</span>
                </div>
                <div className="sm:col-span-2 p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
                  <b className="text-emerald-300">Kelemahan Fatal & Kondisi Kekalahan:</b>{" "}
                  <span className="text-zinc-300">{duel.kelemahan_fatal || "-"}</span>
                </div>
              </div>
            )}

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
  pendingVerses,
  onRefresh,
  onInspectChar,
  onOpenCreateProfile,
}: {
  isOpen: boolean;
  onClose: () => void;
  pendingChars: FullCharacterItem[];
  pendingVerses: any[];
  onRefresh: () => void;
  onInspectChar: (c: FullCharacterItem) => void;
  onOpenCreateProfile?: () => void;
}) {
  const [tierInputs, setTierInputs] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApproveChar = async (char: FullCharacterItem) => {
    const finalTier = (
      tierInputs[char.id] ||
      char.ai_admin_notes?.rekomendasi_tier_admin ||
      char.ai_summary?.rekomendasi_tier_admin ||
      ""
    ).trim();
    if (!finalTier) return alert("Isi Tier Final terlebih dahulu (contoh: Tier 6²o (U))");

    setBusyId(char.id);
    const supabase = getSupabase(); if (!supabase) return;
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
    const supabase = getSupabase(); if (!supabase) return;
    await supabase.from("characters").delete().eq("id", id);
    setBusyId(null);
    onRefresh();
  };

  const handleApproveVerse = async (id: string) => {
    setBusyId(id);
    const supabase = getSupabase(); if (!supabase) return;
    await supabase.from("verses").update({ submission_status: "APPROVED" }).eq("id", id);
    setBusyId(null);
    onRefresh();
  };

  const handleRejectVerse = async (id: string) => {
    if (!confirm("Tolak & hapus pengajuan Verse ini?")) return;
    setBusyId(id);
    const supabase = getSupabase(); if (!supabase) return;
    await supabase.from("verses").delete().eq("id", id);
    setBusyId(null);
    onRefresh();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-400">★ Antrean Submission Founder</h2>
            <p className="text-xs text-zinc-400">
              {pendingChars.length} Karakter & {pendingVerses.length} Verse menunggu penetapan Tier Final
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-xs px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300"
          >
            Tutup ✕
          </button>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Antrean Profil Karakter</h3>
          {pendingChars.length === 0 ? (
            <p className="text-xs text-zinc-500 p-3 rounded-xl bg-zinc-900/50">Tidak ada antrean karakter saat ini.</p>
          ) : (
            pendingChars.map((c) => {
              const recTier = c.ai_admin_notes?.rekomendasi_tier_admin || c.ai_summary?.rekomendasi_tier_admin || "";
              return (
                <div key={c.id} className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                  <div className="flex items-center gap-3">
                    {c.image_url && (
                      <img src={c.image_url} alt={c.name} className="w-12 h-12 rounded-lg object-cover border border-zinc-700" />
                    )}
                    <div className="flex-1">
                      <div className="font-bold text-sm text-white">{c.name}</div>
                      <div className="text-[11px] text-zinc-400">
                        {c.verse_name} • {c.category} • Pengaju: {c.submitter_social || c.author_username}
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

                  {recTier && (
                    <div className="text-[11px] p-2 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-emerald-200">
                      <b>Rekomendasi Tier AI Kurator:</b> {recTier}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder={recTier || "Ketik Tier Final (contoh: Tier 6²o (U))"}
                      value={tierInputs[c.id] ?? recTier}
                      onChange={(e) => setTierInputs({ ...tierInputs, [c.id]: e.target.value })}
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleApproveChar(c)}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs"
                    >
                      ✓ Approve & Tayangkan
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

        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Antrean Verse / Kosmologi</h3>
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
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-bold text-xs"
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
        <div className="flex justify-end pt-3 border-t border-zinc-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenCreateProfile) onOpenCreateProfile();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow"
          >
            ★ Buat Profil
          </button>
        </div>
      </div>
    </div>
  );
}
