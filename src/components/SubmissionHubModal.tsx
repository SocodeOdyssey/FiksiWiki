"use client";

import { useState, useRef, useEffect } from "react";
import { getSupabase } from "@/lib/supabase";

interface AutoTextareaProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minRows?: number;
  required?: boolean;
}

function AutoTextarea({ value, onChange, placeholder, minRows = 2, required }: AutoTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      required={required}
      placeholder={placeholder}
      onFocus={adjustHeight}
      onChange={(e) => {
        onChange(e.target.value);
        adjustHeight();
      }}
      className="w-full bg-zinc-900/90 border border-zinc-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none resize-none overflow-hidden transition-all"
    />
  );
}

interface VisualProofItem {
  claim: string;
  media_url: string;
  uploading?: boolean;
}

interface SubmissionHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { id: string; username: string } | null;
  defaultTab?: "character" | "verse";
  onSuccess?: () => void;
}

export default function SubmissionHubModal({
  isOpen,
  onClose,
  currentUser,
  defaultTab = "character",
  onSuccess,
}: SubmissionHubModalProps) {
  const [activeTab, setActiveTab] = useState<"character" | "verse">(defaultTab);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [profileImg, setProfileImg] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [name, setName] = useState("");
  const [verseName, setVerseName] = useState("");
  const [category, setCategory] = useState<"OC" | "Story" | "Non-Story" | "Populer" | "Parodi">("OC");
  const [submitterSocial, setSubmitterSocial] = useState("");
  const [dfns, setDfns] = useState("");
  const [dmg, setDmg] = useState("");
  const [speed, setSpeed] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [abilitiesFisik, setAbilitiesFisik] = useState("");
  const [abilitiesElemen, setAbilitiesElemen] = useState("");
  const [abilitiesHax, setAbilitiesHax] = useState("");
  const [sifatKarakter, setSifatKarakter] = useState("");
  const [polaPikir, setPolaPikir] = useState("");
  const [strategiSering, setStrategiSering] = useState("");
  const [strategi1x, setStrategi1x] = useState("");
  const [visualProofs, setVisualProofs] = useState<VisualProofItem[]>([
    { claim: "", media_url: "" },
  ]);
  const [eqStandar, setEqStandar] = useState("");
  const [eqSituasional, setEqSituasional] = useState("");
  const [eqWajib, setEqWajib] = useState("");
  const [jangkauan, setJangkauan] = useState("");
  const [kelemahan, setKelemahan] = useState("");
  const [catatanTambahan, setCatatanTambahan] = useState("");

  const [vName, setVName] = useState("");
  const [vSocial, setVSocial] = useState("");
  const [vHierarki, setVHierarki] = useState("");
  const [vTokoh, setVTokoh] = useState("");

  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: "assistant" | "user"; content: string }[]>([]);
  const [userReply, setUserReply] = useState("");
  const [interviewDone, setInterviewDone] = useState(false);
  const [openAbilities, setOpenAbilities] = useState(true);

  if (!isOpen) return null;

  const uploadToSupabase = async (file: File, folder: string): Promise<string> => {
    const supabase = getSupabase(); if (!supabase) throw new Error("Koneksi database belum siap");
    const ext = file.name.split(".").pop() || "png";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("fiksiwiki-media").upload(filePath, file);
    if (error) throw new Error(`Gagal unggah gambar: ${error.message}`);
    const { data } = supabase.storage.from("fiksiwiki-media").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAvatar(true);
      setErrorMsg("");
      const url = await uploadToSupabase(file, "avatars");
      setProfileImg(url);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleProofUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setVisualProofs((prev) => prev.map((item, i) => (i === idx ? { ...item, uploading: true } : item)));
      const url = await uploadToSupabase(file, "proofs");
      setVisualProofs((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, media_url: url, uploading: false } : item))
      );
    } catch (err: any) {
      setErrorMsg(err.message);
      setVisualProofs((prev) => prev.map((item, i) => (i === idx ? { ...item, uploading: false } : item)));
    }
  };

  const buildCharacterPayload = () => ({
    name,
    image_url: profileImg,
    verse_name: verseName,
    category,
    submitter_social: submitterSocial,
    dfns,
    dmg,
    speed,
    deskripsi,
    abilities_fisik: abilitiesFisik,
    abilities_elemen: abilitiesElemen,
    abilities_hax: abilitiesHax,
    sifat_karakter: sifatKarakter,
    pola_pikir: polaPikir,
    strategi_sering: strategiSering,
    strategi_1x: strategi1x,
    bukti_teks: visualProofs.map((p, i) => `[Bukti ${i + 1}] ${p.claim}${p.media_url ? ` (URL Media: ${p.media_url})` : ""}`).join("\n"),
    equipment_standar: eqStandar,
    equipment_situasional: eqSituasional,
    equipment_wajib: eqWajib,
    jangkauan,
    kelemahan,
    catatan_tambahan: catatanTambahan,
  });

  const runCuratorInterview = async (updatedMessages: { role: "assistant" | "user"; content: string }[]) => {
    setInterviewLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/curator-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formData: buildCharacterPayload(),
          messages: updatedMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghubungi AI Kurator");

      const nextHistory = [
        ...updatedMessages,
        { role: "assistant" as const, content: data.curator_message },
      ];
      setChatHistory(nextHistory);

      if (data.is_complete && !data.has_violation) {
        setInterviewDone(true);
        await saveCharacterToQueue(nextHistory, data.interview_summary, data.ai_admin_notes);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setInterviewLoading(false);
    }
  };

  const saveCharacterToQueue = async (
    transcript: { role: string; content: string }[],
    summary: any,
    adminNotes: any
  ) => {
    if (!currentUser) return;
    const supabase = getSupabase(); if (!supabase) throw new Error("Koneksi database belum siap");
    const { error } = await supabase.from("characters").insert({
      author_id: currentUser.id,
      author_username: submitterSocial.trim() || currentUser.username,
      name: name.trim(),
      verse_name: verseName.trim() || "Independent / OC",
      category,
      claimed_tier: "Menunggu Tier Final Founder",
      final_tier: null,
      image_url: profileImg,
      submitter_social: submitterSocial.trim(),
      dfns: dfns.trim(),
      dmg: dmg.trim(),
      speed: speed.trim(),
      deskripsi: deskripsi.trim(),
      abilities_fisik: abilitiesFisik.trim(),
      abilities_elemen: abilitiesElemen.trim(),
      abilities_hax: abilitiesHax.trim(),
      bukti_teks: visualProofs.map((p) => `• ${p.claim}`).join("\n"),
      equipment_standar: eqStandar.trim(),
      equipment_situasional: eqSituasional.trim(),
      equipment_wajib: eqWajib.trim(),
      jangkauan: jangkauan.trim(),
      kelemahan: kelemahan.trim(),
      catatan_tambahan: catatanTambahan.trim(),
      visual_proofs: visualProofs.filter((p) => p.claim.trim() || p.media_url),
      interview_transcript: transcript,
      interview_summary: {
        standar: summary?.standar || { ketahanan: dfns, kecepatan: speed, kerusakan: dmg, equipment_standar: eqStandar },
        duel: {
          sifat_karakter: sifatKarakter.trim() || summary?.duel?.sifat_karakter || "-",
          pola_pikir: polaPikir.trim() || summary?.duel?.pola_pikir || "-",
          strategi_sering: strategiSering.trim() || summary?.duel?.strategi_sering || "-",
          strategi_1x: strategi1x.trim() || summary?.duel?.strategi_1x || "-",
          kelemahan_fatal: kelemahan.trim() || summary?.duel?.kelemahan_fatal || "-",
        },
      },
      ai_admin_notes: adminNotes || {},
      ai_summary: adminNotes || {},
      submission_status: "PENDING_FOUNDER",
    });

    if (error) {
      setErrorMsg(`Gagal menyimpan ke antrean Founder: ${error.message}`);
    } else if (onSuccess) {
      onSuccess();
    }
  };

  const handleTriggerSubmitCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg("Silakan login terlebih dahulu sebelum mengajukan profil.");
      return;
    }
    if (!profileImg) {
      setErrorMsg("Foto / Gambar Profil Karakter wajib diunggah sebelum melanjutkan!");
      return;
    }
    setInterviewOpen(true);
    setInterviewDone(false);
    setChatHistory([]);
    await runCuratorInterview([]);
  };

  const handleSendInterviewReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userReply.trim() || interviewLoading) return;
    const updated = [...chatHistory, { role: "user" as const, content: userReply.trim() }];
    setChatHistory(updated);
    setUserReply("");
    await runCuratorInterview(updated);
  };

  const handleSubmitVerse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return setErrorMsg("Silakan login terlebih dahulu.");
    setSubmitting(true);
    setErrorMsg("");
    try {
      const supabase = getSupabase(); if (!supabase) throw new Error("Koneksi database belum siap");
      const { error } = await supabase.from("verses").insert({
        name: vName.trim(),
        author_id: currentUser.id,
        author_username: vSocial.trim() || currentUser.username,
        submitter_social: vSocial.trim(),
        hierarchy: vHierarki.trim(),
        notables: vTokoh.trim(),
        submission_status: "PENDING_FOUNDER",
      });
      if (error) throw new Error(error.message);
      alert("Pengajuan Verse berhasil dikirim ke Antrean Founder!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-emerald-400">± Form Pengajuan VS-AFOCS</h2>
            <p className="text-xs text-zinc-400">Edisi Revisi ke-10 • Format Standar Bab VI</p>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="text-zinc-400 hover:text-white text-lg leading-none p-1">✕</button>
        </div>

        {!interviewOpen && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800 mb-5">
            <button
              type="button"
              onClick={() => { setActiveTab("character"); setErrorMsg(""); }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition ${
                activeTab === "character" ? "bg-emerald-500 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              Form Karakter (Bab VI.B)
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("verse"); setErrorMsg(""); }}
              className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition ${
                activeTab === "verse" ? "bg-emerald-500 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              Form Verse / Kosmologi
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs">
            {errorMsg}
          </div>
        )}

        {interviewOpen ? (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-700/50">
              <h3 className="text-sm font-bold text-emerald-400">🎙️ Sesi Wawancara AI Kurator FiksiWiki</h3>
              <p className="text-xs text-zinc-300 mt-1">
                AI Kurator memverifikasi plothole serta menggali <b># Standar</b> & <b># Untuk Duel</b> sebelum masuk antrean Founder.
              </p>
            </div>

            <div className="space-y-3 max-h-[50vh] overflow-y-auto p-3 rounded-xl bg-zinc-900/70 border border-zinc-800">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl text-xs sm:text-sm whitespace-pre-line ${
                    msg.role === "assistant"
                      ? "bg-zinc-800/90 border border-zinc-700 text-zinc-100"
                      : "bg-emerald-500/15 border border-emerald-500/40 text-emerald-100 ml-6"
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70">
                    {msg.role === "assistant" ? "AI Kurator VS-AFOCS" : "Jawaban Kreator"}
                  </div>
                  {msg.content}
                </div>
              ))}
              {interviewLoading && (
                <div className="text-xs text-emerald-400 animate-pulse p-2">
                  AI Kurator sedang meninjau jawaban & memeriksa konsistensi narasi...
                </div>
              )}
            </div>

            {interviewDone ? (
              <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-700 text-emerald-200 space-y-3">
                <p className="text-xs sm:text-sm font-semibold">
                  ✅ Wawancara Selesai! Draf karakter beserta hasil tanya-jawab sudah masuk ke Antrean Founder.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm"
                >
                  Selesai & Kembali
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendInterviewReply} className="space-y-2">
                <AutoTextarea
                  value={userReply}
                  onChange={setUserReply}
                  placeholder="Tulis jawaban wawancara secara jelas & bebas satuan metrik..."
                  minRows={2}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInterviewOpen(false)}
                    className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs"
                  >
                    ← Edit Form
                  </button>
                  <button
                    type="submit"
                    disabled={interviewLoading || !userReply.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white font-bold text-xs sm:text-sm"
                  >
                    Kirim Jawaban ke AI Kurator
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : activeTab === "character" ? (
          <form onSubmit={handleTriggerSubmitCharacter} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-dashed border-emerald-500/60">
              <label className="block text-xs font-bold text-emerald-400 mb-1.5">
                Gambar / Foto Profil Karakter (Wajib) *
              </label>
              <div className="flex items-center gap-3">
                {profileImg ? (
                  <img src={profileImg} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-zinc-700" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-zinc-800 flex items-center justify-center text-[10px] text-zinc-500 text-center p-1">
                    Belum ada foto
                  </div>
                )}
                <div className="flex-1">
                  <div className="space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="text-xs text-zinc-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-500 file:text-white"
                    />
                    <input
                      type="url"
                      value={profileImg}
                      onChange={(e) => setProfileImg(e.target.value)}
                      placeholder="Atau tempel link URL foto profil karakter..."
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none"
                    />
                  </div>
                  {uploadingAvatar && <p className="text-[11px] text-emerald-400 mt-1">Mengunggah foto...</p>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Karakter *</label>
                <AutoTextarea value={name} onChange={setName} placeholder="Contoh: Kaelen Voss" minRows={1} required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Asal Verse / Semesta *</label>
                <AutoTextarea value={verseName} onChange={setVerseName} placeholder="Contoh: Kronik Retakan Langit" minRows={1} required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Kategori (Quick Select) *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100"
                >
                  <option value="OC">OC (Original Character)</option>
                  <option value="Story">Fiksi Story (Novel/Komik/Anime/Game)</option>
                  <option value="Non-Story">Fiksi Non-Story (SCP/Arsip/Ilustrasi)</option>
                  <option value="Populer">Karakter Fiksi Populer</option>
                  <option value="Parodi">Fiksi Parodi / Fanmade</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Pengaju (Medsos Non-WA) *</label>
                <AutoTextarea value={submitterSocial} onChange={setSubmitterSocial} placeholder="@username (TikTok / IG / Discord / X)" minRows={1} required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Deskripsi & Konteks Cerita *</label>
              <AutoTextarea value={deskripsi} onChange={setDeskripsi} placeholder="Latar belakang cerita & fase wujud..." minRows={3} required />
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <button
                type="button"
                onClick={() => setOpenAbilities(!openAbilities)}
                className="w-full flex items-center justify-between text-left"
              >
                <span className="text-xs font-bold text-emerald-400">Powers & Abilities (DFNS, DMG, S)</span>
                <span className="text-xs font-mono text-zinc-400">{openAbilities ? "▲" : "▼"}</span>
              </button>
              {openAbilities && (
                <div className="space-y-3 mt-3 pt-3 border-t border-zinc-800/80">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">DFNS (Ketahanan) *</label>
                      <AutoTextarea value={dfns} onChange={setDfns} placeholder="Objek nyata: Kebal Peluru" minRows={1} required />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">DMG (Daya Hancur) *</label>
                      <AutoTextarea value={dmg} onChange={setDmg} placeholder="Objek nyata: Tembok Beton" minRows={1} required />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1">S (Kecepatan) *</label>
                      <AutoTextarea value={speed} onChange={setSpeed} placeholder="Fenomena: Petir Alami" minRows={1} required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1">Kemampuan Utama (Fisik, Elemen & Teknis) *</label>
                    <AutoTextarea value={abilitiesFisik} onChange={setAbilitiesFisik} placeholder="Tuliskan seluruh kemampuan fisik, bela diri, sihir, atau manipulasi elemen secara ringkas..." minRows={2} required />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Hax & Resistensi (Opsional — sertakan syarat & batas skala)</label>
                    <AutoTextarea value={abilitiesHax} onChange={setAbilitiesHax} placeholder="Opsional: manipulasi waktu/ruang/jiwa, negation, serta bukti resistensi..." minRows={1} />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="text-xs font-bold text-emerald-400">Karakteristik Bertarung</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">Sifat Karakter *</label>
                  <AutoTextarea value={sifatKarakter} onChange={setSifatKarakter} placeholder="Agresif, tenang, arogan, berhati-hati..." minRows={1} required />
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">Pola Pikir Karakter *</label>
                  <AutoTextarea value={polaPikir} onChange={setPolaPikir} placeholder="Cara membaca situasi & merespons ancaman..." minRows={1} required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">Strategi yang Sering Dipakai *</label>
                  <AutoTextarea value={strategiSering} onChange={setStrategiSering} placeholder="Pola serangan pembuka & kombo andalan..." minRows={1} required />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Strategi yang 1x Dipakai (Opsional)</label>
                  <AutoTextarea value={strategi1x} onChange={setStrategi1x} placeholder="Kartu truf / jurus pamungkas berisiko tinggi + konsekuensinya..." minRows={1} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">Kelemahan Fatal & Kondisi Kekalahan *</label>
                <AutoTextarea value={kelemahan} onChange={setKelemahan} placeholder="Celah spesifik, pantangan, atau syarat mutlak kekalahan..." minRows={1} required />
              </div>
            </div>
            <div className="space-y-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">Bukti / Feats Visual (Klaim + Media)</span>
                <button
                  type="button"
                  onClick={() => setVisualProofs([...visualProofs, { claim: "", media_url: "" }])}
                  className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-300 font-semibold"
                >
                  + Tambah Bukti
                </button>
              </div>
              {visualProofs.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Bukti #{idx + 1}</span>
                    {visualProofs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setVisualProofs(visualProofs.filter((_, i) => i !== idx))}
                        className="text-red-400 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <AutoTextarea
                    value={item.claim}
                    onChange={(val) =>
                      setVisualProofs(visualProofs.map((p, i) => (i === idx ? { ...p, claim: val } : p)))
                    }
                    placeholder="Tulis klaim feats / kutipan bab cerita..."
                    minRows={2}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleProofUpload(idx, e)}
                        className="text-[11px] text-zinc-400 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-zinc-800 file:text-zinc-200"
                      />
                      {item.uploading && <span className="text-[11px] text-emerald-400">Uploading...</span>}
                      {item.media_url && <span className="text-[11px] text-emerald-400">✓ Media siap</span>}
                    </div>
                    <input
                      type="url"
                      value={item.media_url}
                      onChange={(e) =>
                        setVisualProofs(visualProofs.map((p, i) => (i === idx ? { ...p, media_url: e.target.value } : p)))
                      }
                      placeholder="Atau tempel link URL bukti gambar/sumber (Wikimedia, SCP, Wiki resmi, dll)..."
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Senjata Standar (Opsional)</label>
                <AutoTextarea value={eqStandar} onChange={setEqStandar} placeholder="Perlengkapan bawaan utama" minRows={1} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Situasional (Pemicu o)</label>
                <AutoTextarea value={eqSituasional} onChange={setEqSituasional} placeholder="Alat/kondisi bersyarat" minRows={1} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Perlengkapan Wajib</label>
                <AutoTextarea value={eqWajib} onChange={setEqWajib} placeholder="Alat inti agar kekuatan aktif" minRows={1} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Jangkauan *</label>
              <AutoTextarea value={jangkauan} onChange={setJangkauan} placeholder="Jarak dekat / Satu distrik / Lintas realitas" minRows={1} required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Catatan Tambahan (Opsional)</label>
              <AutoTextarea value={catatanTambahan} onChange={setCatatanTambahan} placeholder="Rincian Margin Ø0–Øn, fase tambahan..." minRows={1} />
            </div>

            <button
              type="submit"
              disabled={uploadingAvatar}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm transition shadow-lg"
            >
              Submit &gt;&gt;
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitVerse} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Verse *</label>
              <AutoTextarea value={vName} onChange={setVName} placeholder="Judul Semesta / Karya" minRows={1} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Pengaju (Medsos Non-WA) *</label>
              <AutoTextarea value={vSocial} onChange={setVSocial} placeholder="@username (TikTok / IG / Discord / X)" minRows={1} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Hierarki (Opsional)</label>
              <AutoTextarea value={vHierarki} onChange={setVHierarki} placeholder="Susunan lapisan wadah eksistensi: (U) → (A) → (U²)" minRows={3} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Tokoh-tokoh</label>
              <AutoTextarea value={vTokoh} onChange={setVTokoh} placeholder="Daftar karakter utama di dalam verse tersebut" minRows={2} />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm transition"
            >
              {submitting ? "Mengirim..." : "Submit &gt;&gt;"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
