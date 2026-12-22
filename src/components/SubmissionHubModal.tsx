"use client";

import { useState, useRef, useEffect } from "react";
import { getSupabase } from "@/lib/supabase";
import ArchivalProfileEditor from "@/components/ArchivalProfileEditor";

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
    el.style.height = el.scrollHeight + "px";
  };
  useEffect(() => { adjustHeight(); }, [value]);
  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      required={required}
      placeholder={placeholder}
      onFocus={adjustHeight}
      onChange={(e) => { onChange(e.target.value); adjustHeight(); }}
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
  const [submittedMsg, setSubmittedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [globalQueueCount, setGlobalQueueCount] = useState<number>(0);
  const [myActiveSubmissions, setMyActiveSubmissions] = useState<any[]>([]);
  const [codeInput, setCodeInput] = useState("");
  const [unlockedChar, setUnlockedChar] = useState<any | null>(null);
  const [checkingCode, setCheckingCode] = useState(false);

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
  const [visualProofs, setVisualProofs] = useState<VisualProofItem[]>([{ claim: "", media_url: "" }]);
  const [eqStandar, setEqStandar] = useState("");
  const [eqSituasional, setEqSituasional] = useState("");
  const [eqWajib, setEqWajib] = useState("");
  const [jangkauan, setJangkauan] = useState("");
  const [kelemahan, setKelemahan] = useState("");
  const [catatanTambahan, setCatatanTambahan] = useState("");
  const [openAbilities, setOpenAbilities] = useState(true);

  const [vName, setVName] = useState("");
  const [vSocial, setVSocial] = useState("");
  const [vHierarki, setVHierarki] = useState("");
  const [vTokoh, setVTokoh] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    async function loadQueueInfo() {
      const supabase = getSupabase();
      if (!supabase) return;
      const { count } = await supabase
        .from("characters")
        .select("id", { count: "exact", head: true })
        .in("submission_status", ["PENDING_FOUNDER", "INTERVIEW"]);
      setGlobalQueueCount(count || 0);

      if (currentUser) {
        const { data } = await supabase
          .from("characters")
          .select("id, name, verse_name, category, submitter_social, deskripsi, submission_status, interview_note, invite_code")
          .eq("author_id", currentUser.id)
          .in("submission_status", ["PENDING_FOUNDER", "INTERVIEW", "CODE_ISSUED"])
          .order("created_at", { ascending: false });
        if (data) setMyActiveSubmissions(data);
      }
    }
    loadQueueInfo();
  }, [isOpen, currentUser, submittedMsg]);

  if (!isOpen) return null;

  const uploadToSupabase = async (file: File, folder: string): Promise<string> => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Koneksi database belum siap");
    const ext = file.name.split(".").pop() || "png";
    const filePath = folder + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    const { error } = await supabase.storage.from("fiksiwiki-media").upload(filePath, file);
    if (error) throw new Error("Gagal unggah gambar: " + error.message);
    const { data } = supabase.storage.from("fiksiwiki-media").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setErrorMsg("");
    try {
      const url = await uploadToSupabase(file, "profiles");
      setProfileImg(url);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal mengunggah foto profil");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleProofUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const copy = [...visualProofs];
    copy[idx].uploading = true;
    setVisualProofs(copy);
    try {
      const url = await uploadToSupabase(file, "proofs");
      copy[idx].media_url = url;
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal mengunggah bukti visual");
    } finally {
      copy[idx].uploading = false;
      setVisualProofs([...copy]);
    }
  };

  const handleVerifyCode = async (customCode?: string) => {
    const targetCode = (customCode ?? codeInput).trim().toUpperCase();
    if (!targetCode) return setErrorMsg("Masukkan Kode Khusus terlebih dahulu.");
    if (!currentUser) return setErrorMsg("Silakan login terlebih dahulu.");
    setCheckingCode(true);
    setErrorMsg("");
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Koneksi database belum siap");
      const { data, error } = await supabase
        .from("characters")
        .select("*")
        .eq("author_id", currentUser.id)
        .eq("invite_code", targetCode)
        .eq("submission_status", "CODE_ISSUED")
        .maybeSingle();
      if (error || !data) throw new Error("Kode tidak valid, salah akun, atau sudah pernah digunakan.");
      setUnlockedChar(data);
      setName(data.name || "");
      setVerseName(data.verse_name || "");
      setCategory(data.category || "OC");
      setSubmitterSocial(data.submitter_social || "");
      setDeskripsi(data.deskripsi || "");
      setProfileImg(data.profile_img || data.image_url || "");
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setCheckingCode(false);
    }
  };

  const handleSubmitPitch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!currentUser) return setErrorMsg("Silakan login terlebih dahulu.");
    setSubmitting(true);
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Koneksi database belum siap");
      const { count } = await supabase
        .from("characters")
        .select("id", { count: "exact", head: true })
        .in("submission_status", ["PENDING_FOUNDER", "INTERVIEW"]);
      if ((count || 0) >= 3) throw new Error("Antrean Submission penuh (3/3). Tunggu Founder/Moderator menyetujui.");
      const { error } = await supabase.from("characters").insert({
        name: name.trim(),
        verse_name: verseName.trim(),
        category,
        author_id: currentUser.id,
        author_username: submitterSocial.trim() || currentUser.username,
        submitter_social: submitterSocial.trim(),
        deskripsi: deskripsi.trim(),
        claimed_tier: "Menunggu Audit",
        coin_cost: 1,
        coin_reward: 0,
        dfns: "-",
        dmg: "-",
        speed: "-",
        abilities_fisik: "",
        abilities_elemen: "",
        abilities_hax: "",
        bukti_teks: "",
        submission_status: "PENDING_FOUNDER",
      });
      if (error) throw new Error(error.message);
      setSubmittedMsg("Submission Terkirim! Tunggu Founder menyetujui");
      setName("");
      setVerseName("");
      setSubmitterSocial("");
      setDeskripsi("");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal mengirim submission.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFullProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!currentUser || !unlockedChar) return;
    if (!profileImg.trim()) return setErrorMsg("Foto / Gambar Profil atau URL Media wajib diisi!");
    setSubmitting(true);
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Koneksi database belum siap");
      const votingDeadline = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
      const validProofs = visualProofs.filter((p) => p.claim.trim() || p.media_url.trim());
      const buktiTeksGabungan = validProofs
        .map((p, i) => (i + 1) + ". " + p.claim + (p.media_url ? " (" + p.media_url + ")" : ""))
        .join("\n");
      const { error } = await supabase
        .from("characters")
        .update({
          name: name.trim(),
          verse_name: verseName.trim(),
          category,
          author_username: submitterSocial.trim() || currentUser.username,
          submitter_social: submitterSocial.trim(),
          profile_img: profileImg.trim(),
          image_url: profileImg.trim(),
          dfns: dfns.trim(),
          dmg: dmg.trim(),
          speed: speed.trim(),
          deskripsi: deskripsi.trim(),
          abilities_fisik: abilitiesFisik.trim(),
          abilities_elemen: abilitiesElemen.trim(),
          abilities_hax: abilitiesHax.trim(),
          sifat_karakter: sifatKarakter.trim(),
          pola_pikir: polaPikir.trim(),
          strategi_sering: strategiSering.trim(),
          strategi_1x: strategi1x.trim(),
          visual_proofs: validProofs,
          bukti_teks: buktiTeksGabungan || "-",
          equipment_standar: eqStandar.trim(),
          equipment_situasional: eqSituasional.trim(),
          equipment_wajib: eqWajib.trim(),
          jangkauan: jangkauan.trim(),
          kelemahan: kelemahan.trim(),
          catatan_tambahan: catatanTambahan.trim(),
          invite_code: null,
          submission_status: "VOTING_72H",
          voting_ends_at: votingDeadline,
        })
        .eq("id", unlockedChar.id);
      if (error) throw new Error(error.message);
      setUnlockedChar(null);
      setSubmittedMsg("Profil lengkap terkirim! Karakter masuk tahap analisis voter selama 72 jam sebelum tampil di halaman utama.");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal mengirim profil lengkap.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitVerse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return setErrorMsg("Silakan login terlebih dahulu.");
    setSubmitting(true);
    setErrorMsg("");
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Koneksi database belum siap");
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
      setSubmittedMsg("Submission Terkirim! Tunggu Founder menyetujui");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (unlockedChar && currentUser) {
    return (
      <ArchivalProfileEditor
        unlockedChar={unlockedChar}
        currentUser={currentUser}
        onCancel={() => setUnlockedChar(null)}
        onSuccess={(msg) => {
          setUnlockedChar(null);
          setSubmittedMsg(msg);
          if (onSuccess) onSuccess();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl text-zinc-100">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-emerald-400">± Form Pengajuan VS-AFOCS</h2>
            <p className="text-xs text-zinc-400">
              {unlockedChar ? "Tahap 2: Pembuatan Profil Lengkap" : "Tahap 1: Pengajuan Konsep • Antrean (" + globalQueueCount + "/3)"}
            </p>
          </div>
          <button
            onClick={() => { setSubmittedMsg(""); setUnlockedChar(null); onClose(); }}
            aria-label="Tutup"
            className="text-zinc-400 hover:text-white text-lg leading-none p-1"
          >
            ✕
          </button>
        </div>

        {!submittedMsg && !unlockedChar && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800 mb-5">
            <button
              type="button"
              onClick={() => { setActiveTab("character"); setErrorMsg(""); }}
              className={"py-2 text-xs sm:text-sm font-semibold rounded-lg transition " + (activeTab === "character" ? "bg-emerald-500 text-white" : "text-zinc-400 hover:text-white")}
            >
              Pengajuan Karakter
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("verse"); setErrorMsg(""); }}
              className={"py-2 text-xs sm:text-sm font-semibold rounded-lg transition " + (activeTab === "verse" ? "bg-emerald-500 text-white" : "text-zinc-400 hover:text-white")}
            >
              Form Verse / Kosmologi
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs">{errorMsg}</div>
        )}

        {submittedMsg ? (
          <div className="p-6 sm:p-8 bg-zinc-900 border-2 border-emerald-500/80 text-center space-y-5">
            <p className="text-sm sm:text-base font-semibold text-emerald-300 leading-relaxed">{submittedMsg}</p>
            <button
              type="button"
              onClick={() => { setSubmittedMsg(""); onClose(); }}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs sm:text-sm transition"
            >
              Tutup
            </button>
          </div>
        ) : activeTab === "character" ? (
          <>
            {!unlockedChar && (
              <div className="mb-5 p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                {myActiveSubmissions.map((sub) => (
                  <div key={sub.id} className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{sub.name} ({sub.verse_name})</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-700/50 rounded">
                        {sub.submission_status === "CODE_ISSUED" ? "KODE TERBIT" : sub.submission_status === "INTERVIEW" ? "TAHAP WAWANCARA" : "MENUNGGU ANTREAN"}
                      </span>
                    </div>
                    {sub.interview_note && (
                      <div className="p-2 rounded bg-amber-950/40 border border-amber-700/50 text-amber-200 text-[11px]">
                        <b>Pesan Wawancara Moderator / Founder:</b>
                        <p className="mt-1 whitespace-pre-line">{sub.interview_note}</p>
                      </div>
                    )}
                    {sub.submission_status === "CODE_ISSUED" && sub.invite_code && (
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-emerald-400 font-bold">Kode: {sub.invite_code}</span>
                        <button
                          type="button"
                          onClick={() => handleVerifyCode(sub.invite_code)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-[11px]"
                        >
                          Buka Form Profil →
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                    Sudah mendapat Kode Khusus? Masukkan untuk membuat profil lengkap:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="Contoh: FVSW-8X92"
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-mono uppercase text-white"
                    />
                    <button
                      type="button"
                      disabled={checkingCode}
                      onClick={() => handleVerifyCode()}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      {checkingCode ? "Cek..." : "Buka Form"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!unlockedChar ? (
              <form onSubmit={handleSubmitPitch} className="space-y-4">
                <p className="text-[11px] text-zinc-400 bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800">
                  Ajukan konsep dasar karakter terlebih dahulu. Jika lolos uji konsistensi (atau selesai sesi wawancara), Founder/Moderator akan memberikan <b>Kode Khusus</b> untuk mengisi profil lengkap.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Karakter *</label>
                    <AutoTextarea value={name} onChange={setName} placeholder="Nama lengkap karakter" minRows={1} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Verse / Asal *</label>
                    <AutoTextarea value={verseName} onChange={setVerseName} placeholder="Asal verse / dunia" minRows={1} required />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Kategori *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full bg-zinc-900/90 border border-zinc-700 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-zinc-100 outline-none"
                    >
                      <option value="OC">OC</option>
                      <option value="Story">Story</option>
                      <option value="Non-Story">Non-Story</option>
                      <option value="Populer">Populer</option>
                      <option value="Parodi">Parodi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Akun Sosmed (Untuk Wawancara) *</label>
                    <AutoTextarea value={submitterSocial} onChange={setSubmitterSocial} placeholder="@username (TikTok / IG / Discord / X)" minRows={1} required />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Konsep Karakter, Kekuatan Inti & Kelemahan *</label>
                  <AutoTextarea value={deskripsi} onChange={setDeskripsi} placeholder="Jelaskan konsep cerita, puncak kekuatan, dan kelemahannya secara ringkas..." minRows={4} required />
                </div>

                <button
                  type="submit"
                  disabled={submitting || globalQueueCount >= 3}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition"
                >
                  {globalQueueCount >= 3
                    ? "Antrean Penuh (3/3) — Tunggu Giliran"
                    : submitting
                    ? "Mengirim..."
                    : "Submit >>"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitFullProfile} className="space-y-4">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-700/50 text-xs text-emerald-300">
                  <span>✓ Kode Khusus Terverifikasi untuk <b>{unlockedChar.name}</b></span>
                  <button type="button" onClick={() => setUnlockedChar(null)} className="underline text-[11px]">Batal</button>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-dashed border-emerald-500/60 space-y-2.5">
                  <label className="block text-xs font-bold text-emerald-400">
                    Foto / Gambar Profil atau Link URL Media (Wajib) *
                  </label>
                  <div className="flex items-center gap-3">
                    {profileImg && (
                      <img src={profileImg} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-emerald-500/50" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="text-xs text-zinc-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-500/20 file:text-emerald-300 hover:file:bg-emerald-500/30"
                    />
                  </div>
                  <AutoTextarea value={profileImg} onChange={setProfileImg} placeholder="Atau tempel link URL gambar / media (https://...)" minRows={1} />
                  {uploadingAvatar && <p className="text-[11px] text-emerald-400">Mengunggah foto...</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Karakter *</label>
                    <AutoTextarea value={name} onChange={setName} placeholder="Nama lengkap karakter" minRows={1} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Verse / Asal *</label>
                    <AutoTextarea value={verseName} onChange={setVerseName} placeholder="Asal verse / dunia" minRows={1} required />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">DFNS (Pertahanan) *</label>
                    <AutoTextarea value={dfns} onChange={setDfns} placeholder="Ketahanan fisik/energi" minRows={1} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">DMG (Daya Serang) *</label>
                    <AutoTextarea value={dmg} onChange={setDmg} placeholder="Daya hancur serangan" minRows={1} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Speed (Kecepatan) *</label>
                    <AutoTextarea value={speed} onChange={setSpeed} placeholder="Kecepatan gerak/reaksi" minRows={1} required />
                  </div>
                </div>

<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Deskripsi / Latar Belakang Lengkap *</label>
<AutoTextarea value={deskripsi} onChange={setDeskripsi} placeholder="Ringkasan latar belakang & lore karakter..." minRows={3} required />
</div>

<div className="border border-zinc-800 rounded-xl p-3 bg-zinc-900/40 space-y-3">
<button
type="button"
onClick={() => setOpenAbilities(!openAbilities)}
className="w-full flex items-center justify-between text-xs font-bold text-emerald-400"
>
<span>Kemampuan & Hax</span>
<span>{openAbilities ? "−" : "+"}</span>
</button>
{openAbilities && (
<div className="space-y-3">
<div>
<label className="block text-[11px] text-zinc-400 mb-1">Fisik & Bela Diri</label>
<AutoTextarea value={abilitiesFisik} onChange={setAbilitiesFisik} placeholder="Teknik fisik, regenerasi, dll." minRows={2} />
</div>
<div>
<label className="block text-[11px] text-zinc-400 mb-1">Elemen & Energi</label>
<AutoTextarea value={abilitiesElemen} onChange={setAbilitiesElemen} placeholder="Manipulasi elemen/energi..." minRows={2} />
</div>
<div>
<label className="block text-[11px] text-zinc-400 mb-1">Hax / Kemampuan Khusus</label>
<AutoTextarea value={abilitiesHax} onChange={setAbilitiesHax} placeholder="Manipulasi ruang/waktu, konsep, dll." minRows={2} />
</div>
</div>
)}
</div>

<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Sifat Karakter</label>
<AutoTextarea value={sifatKarakter} onChange={setSifatKarakter} placeholder="Kepribadian saat bertarung" minRows={2} />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Pola Pikir / Kecerdasan</label>
<AutoTextarea value={polaPikir} onChange={setPolaPikir} placeholder="Gaya analisis & pengambilan keputusan" minRows={2} />
</div>
</div>

<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Strategi Sering Dipakai</label>
<AutoTextarea value={strategiSering} onChange={setStrategiSering} placeholder="Pola serangan/kombo utama" minRows={2} />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Strategi 1x / Situasional</label>
<AutoTextarea value={strategi1x} onChange={setStrategi1x} placeholder="Taktik darurat / sekali pakai" minRows={2} />
</div>
</div>

<div className="space-y-2 border border-zinc-800 rounded-xl p-3 bg-zinc-900/40">
<div className="flex items-center justify-between">
<label className="text-xs font-bold text-emerald-400">Bukti Visual / Link URL Media / Teks Klaim</label>
<button
type="button"
onClick={() => setVisualProofs([...visualProofs, { claim: "", media_url: "" }])}
className="text-[11px] px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-emerald-300"
>
+ Tambah Bukti
</button>
</div>
{visualProofs.map((item, idx) => (
<div key={idx} className="space-y-1.5 p-2 rounded-lg bg-zinc-950/60 border border-zinc-800">
<AutoTextarea
value={item.claim}
onChange={(val) => {
const copy = [...visualProofs];
copy[idx].claim = val;
setVisualProofs(copy);
}}
placeholder={"Klaim bukti #" + (idx + 1)}
minRows={1}
/>
<AutoTextarea
value={item.media_url}
onChange={(val) => {
const copy = [...visualProofs];
copy[idx].media_url = val;
setVisualProofs(copy);
}}
placeholder="Link URL media / gambar / video bukti (https://...)"
minRows={1}
/>
<input
type="file"
accept="image/*"
onChange={(e) => handleProofUpload(idx, e)}
className="text-[11px] text-zinc-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-zinc-800 file:text-zinc-200"
/>
{item.uploading && <p className="text-[10px] text-emerald-400">Mengunggah...</p>}
{item.media_url && <p className="text-[10px] text-emerald-400 truncate">✓ {item.media_url}</p>}
</div>
))}
</div>

<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Perlengkapan Standar</label>
<AutoTextarea value={eqStandar} onChange={setEqStandar} placeholder="Senjata/item utama" minRows={1} />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Perlengkapan Situasional</label>
<AutoTextarea value={eqSituasional} onChange={setEqSituasional} placeholder="Opsional" minRows={1} />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Perlengkapan Wajib</label>
<AutoTextarea value={eqWajib} onChange={setEqWajib} placeholder="Syarat aktif kemampuan" minRows={1} />
</div>
</div>

<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Jangkauan Serangan</label>
<AutoTextarea value={jangkauan} onChange={setJangkauan} placeholder="Jarak dekat/menengah/jauh" minRows={1} />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Kelemahan *</label>
<AutoTextarea value={kelemahan} onChange={setKelemahan} placeholder="Batasan/kelemahan karakter" minRows={1} required />
</div>
</div>

<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Catatan Tambahan</label>
<AutoTextarea value={catatanTambahan} onChange={setCatatanTambahan} placeholder="Info ekstra untuk Founder" minRows={2} />
</div>

<button
type="submit"
disabled={submitting || uploadingAvatar}
className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition"
>
{submitting ? "Mengirim ke Ruang Analisis Voter..." : "Kirim Profil Lengkap (Mulai Analisis 72 Jam) >>"}
</button>
</form>
)}
</>
) : (
<form onSubmit={handleSubmitVerse} className="space-y-4">
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Nama Verse / Kosmologi *</label>
<AutoTextarea value={vName} onChange={setVName} placeholder="Nama dunia/semesta" minRows={1} required />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Akun Sosmed Pengaju *</label>
<AutoTextarea value={vSocial} onChange={setVSocial} placeholder="@username" minRows={1} required />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Struktur / Hierarki Kosmologi *</label>
<AutoTextarea value={vHierarki} onChange={setVHierarki} placeholder="Penjelasan lapisan & skala verse" minRows={4} required />
</div>
<div>
<label className="block text-xs font-semibold text-zinc-300 mb-1">Tokoh Penting</label>
<AutoTextarea value={vTokoh} onChange={setVTokoh} placeholder="Daftar karakter utama di verse ini" minRows={2} />
</div>
<button
type="submit"
disabled={submitting}
className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition"
>
{submitting ? "Mengirim..." : "Submit >>"}
</button>
</form>
)}
</div>
</div>
);
}
