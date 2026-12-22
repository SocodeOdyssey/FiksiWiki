"use client";

import React, { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";

export interface VisualBlock {
  id: string;
  claim: string;
  media_url: string;
  width: number;
  posX: number;
  posY: number;
  uploading?: boolean;
}

interface ArchivalProfileEditorProps {
  unlockedChar: any;
  currentUser: { id: string; username: string };
  onCancel: () => void;
  onSuccess: (msg: string) => void;
}

export default function ArchivalProfileEditor({
  unlockedChar,
  currentUser,
  onCancel,
  onSuccess,
}: ArchivalProfileEditorProps) {
  const [name, setName] = useState("");
  const [verseName, setVerseName] = useState("");
  const [submitterSocial, setSubmitterSocial] = useState(unlockedChar.submitter_social || "");
  const [profileImg, setProfileImg] = useState("");
  const [avatarWidth, setAvatarWidth] = useState(45);
  const [avatarPos, setAvatarPos] = useState({ x: 50, y: 50 });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [dfns, setDfns] = useState("");
  const [dmg, setDmg] = useState("");
  const [speed, setSpeed] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [abilitiesFisik, setAbilitiesFisik] = useState("");
  const [abilitiesElemen, setAbilitiesElemen] = useState("");
  const [abilitiesHax, setAbilitiesHax] = useState("");
  const [jangkauan, setJangkauan] = useState("");
  const [kelemahan, setKelemahan] = useState("");
  const [eqStandar, setEqStandar] = useState("");
  const [eqSituasional, setEqSituasional] = useState("");
  const [eqWajib, setEqWajib] = useState("");
  const [catatanTambahan, setCatatanTambahan] = useState("");

  const [blocks, setBlocks] = useState<VisualBlock[]>([]);
  const [showRefDrawer, setShowRefDrawer] = useState(false);
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");

  const [bottomOffset, setBottomOffset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const activeInputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const updateOffset = () => {
      const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setBottomOffset(kbHeight);
    };
    vv.addEventListener("resize", updateOffset);
    vv.addEventListener("scroll", updateOffset);
    return () => {
      vv.removeEventListener("resize", updateOffset);
      vv.removeEventListener("scroll", updateOffset);
    };
  }, []);

  // Fungsi Style B, I, U pada input/textarea yang sedang aktif
  const applyTextFormat = (type: "B" | "I" | "U") => {
    const el = activeInputRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const selected = el.value.slice(start, end);
    const wrap =
      type === "B" ? "**" + (selected || "teks tebal") + "**" :
      type === "I" ? "*" + (selected || "teks miring") + "*" :
      "<u>" + (selected || "garis bawah") + "</u>";

    const nextVal = el.value.slice(0, start) + wrap + el.value.slice(end);
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set ||
                   Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
    if (setter) {
      setter.call(el, nextVal);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    el.focus();
  };

// Komponen Gambar dengan 4 Sudut Siku (Kiri Atas, Kanan Atas, Kiri Bawah, Kanan Bawah)
function CornerFramedImage({
  src,
  width,
  posX,
  posY,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  caption,
  onCaptionChange,
}: {
  src: string;
  width: number;
  posX: number;
  posY: number;
  onChange: (next: { width?: number; posX?: number; posY?: number }) => void;
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  caption?: string;
  onCaptionChange?: (val: string) => void;
}) {
  const [draggingCorner, setDraggingCorner] = useState(false);
  const startRef = useRef<{ x: number; y: number; w: number; px: number; py: number; mode: "resize" | "pan"; dirX: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent, mode: "resize" | "pan", dirX = 1) => {
    e.stopPropagation();
    const t = e.touches[0];
    if (mode === "resize") setDraggingCorner(true);
    startRef.current = { x: t.clientX, y: t.clientY, w: width, px: posX, py: posY, mode, dirX };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!startRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;

    if (startRef.current.mode === "resize") {
      const deltaPercent = (dx * startRef.current.dirX) / 2.2;
      const nextW = Math.min(100, Math.max(30, Math.round(startRef.current.w + deltaPercent)));
      onChange({ width: nextW });
    } else {
      const nextX = Math.min(100, Math.max(0, Math.round(startRef.current.px - dx / 2)));
      const nextY = Math.min(100, Math.max(0, Math.round(startRef.current.py - dy / 2)));
      onChange({ posX: nextX, posY: nextY });
    }
  };

  const handleTouchEnd = () => {
    startRef.current = null;
    setDraggingCorner(false);
  };

  return (
    <div className="my-4 flex flex-col items-center">
      <div style={{ width: width + "%" }} className="relative select-none transition-[width] duration-75">
        {/* Sudut Kiri Atas */}
        <div
          onTouchStart={(e) => handleTouchStart(e, "resize", -1)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="absolute -top-1.5 -left-1.5 z-20 w-5 h-5 border-t-2 border-l-2 border-emerald-400 cursor-nwse-resize touch-none"
        />
        {/* Sudut Kanan Atas */}
        <div
          onTouchStart={(e) => handleTouchStart(e, "resize", 1)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 border-t-2 border-r-2 border-emerald-400 cursor-nesw-resize touch-none"
        />
        {/* Sudut Kiri Bawah */}
        <div
          onTouchStart={(e) => handleTouchStart(e, "resize", -1)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="absolute -bottom-1.5 -left-1.5 z-20 w-5 h-5 border-b-2 border-l-2 border-emerald-400 cursor-nesw-resize touch-none"
        />
        {/* Sudut Kanan Bawah */}
        <div
          onTouchStart={(e) => handleTouchStart(e, "resize", 1)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="absolute -bottom-1.5 -right-1.5 z-20 w-5 h-5 border-b-2 border-r-2 border-emerald-400 cursor-nwse-resize touch-none"
        />

        {/* Indikator Skala Real-time */}
        {draggingCorner && (
          <div className="absolute top-2 left-2 z-20 px-2 py-0.5 bg-black/85 border border-emerald-500/50 text-[10px] font-mono text-emerald-300">
            {width}%
          </div>
        )}

        {/* Kontrol Urutan & Hapus (SVG Tanpa Emoji) */}
        {(onRemove || onMoveUp || onMoveDown) && (
          <div className="absolute top-1.5 right-1.5 z-20 flex items-center gap-1 bg-black/80 border border-[#262626] px-1.5 py-1">
            {onMoveUp && (
              <button type="button" onClick={onMoveUp} aria-label="Naik" className="p-0.5 text-zinc-400 hover:text-white">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 15l-6-6-6 6"/></svg>
              </button>
            )}
            {onMoveDown && (
              <button type="button" onClick={onMoveDown} aria-label="Turun" className="p-0.5 text-zinc-400 hover:text-white">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
              </button>
            )}
            {onRemove && (
              <button type="button" onClick={onRemove} aria-label="Hapus" className="p-0.5 text-red-400 hover:text-red-300">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            )}
          </div>
        )}

        {/* Gambar yang Bisa Digeser Fokusnya */}
        <img
          src={src}
          alt="Visual Arsip"
          onTouchStart={(e) => handleTouchStart(e, "pan")}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ objectPosition: posX + "% " + posY + "%" }}
          className="w-full max-h-80 object-cover bg-zinc-900 touch-none"
        />
      </div>

      {/* Teks Keterangan Tepat di Bawah Gambar */}
      {onCaptionChange && (
        <input
          type="text"
          value={caption || ""}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="Tulis keterangan / klaim bukti di bawah gambar..."
          className="w-full max-w-md mt-2.5 bg-transparent border-b border-[#262626] focus:border-emerald-500 px-2 py-1 text-center text-xs font-mono text-zinc-300 placeholder-zinc-600 outline-none"
        />
      )}
    </div>
  );
}

  const uploadFile = async (file: File, folder: string): Promise<string> => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Koneksi database belum siap");
    const ext = file.name.split(".").pop() || "png";
    const filePath = folder + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    const { error } = await supabase.storage.from("fiksiwiki-media").upload(filePath, file);
    if (error) throw new Error("Gagal unggah: " + error.message);
    const { data } = supabase.storage.from("fiksiwiki-media").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setErrorMsg("");
    try {
      const url = await uploadFile(file, "profiles");
      setProfileImg(url);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleInsertGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const tempId = "blk-" + Date.now();
    setBlocks((prev) => [...prev, { id: tempId, claim: "", media_url: "", width: 85, posX: 50, posY: 50, uploading: true }]);
    setErrorMsg("");
    try {
      const url = await uploadFile(file, "proofs");
      setBlocks((prev) => prev.map((b) => (b.id === tempId ? { ...b, media_url: url, uploading: false } : b)));
    } catch (err: any) {
      setBlocks((prev) => prev.filter((b) => b.id !== tempId));
      setErrorMsg(err.message);
    }
    e.target.value = "";
  };

  const handleInsertUrlImage = () => {
    const clean = urlDraft.trim();
    if (!clean) return;
    setBlocks((prev) => [...prev, { id: "blk-" + Date.now(), claim: "", media_url: clean, width: 85, posX: 50, posY: 50 }]);
    setUrlDraft("");
    setShowUrlModal(false);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setBlocks(copy);
  };

  const handlePublishProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim() || !verseName.trim() || !deskripsi.trim() || !kelemahan.trim()) {
      return setErrorMsg("Nama, Verse, Latar Belakang, dan Kelemahan wajib diisi.");
    }
    if (!profileImg.trim()) {
      return setErrorMsg("Potret utama karakter wajib diunggah.");
    }

    setSubmitting(true);
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Koneksi database belum siap");
      const votingDeadline = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
      const validBlocks = blocks.filter((b) => b.media_url.trim() || b.claim.trim());
      const buktiTeks = validBlocks
        .map((b, i) => (i + 1) + ". " + (b.claim || "Bukti Visual") + (b.media_url ? " (" + b.media_url + ")" : ""))
        .join("\n");

      const { error } = await supabase
        .from("characters")
        .update({
          name: name.trim(),
          verse_name: verseName.trim(),
          author_username: submitterSocial.trim() || currentUser.username,
          submitter_social: submitterSocial.trim(),
          profile_img: profileImg.trim(),
          image_url: profileImg.trim(),
          dfns: dfns.trim() || "-",
          dmg: dmg.trim() || "-",
          speed: speed.trim() || "-",
          deskripsi: deskripsi.trim(),
          abilities_fisik: abilitiesFisik.trim(),
          abilities_elemen: abilitiesElemen.trim(),
          abilities_hax: abilitiesHax.trim(),
          visual_proofs: validBlocks,
          bukti_teks: buktiTeks || "-",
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
      onSuccess("Naskah profil dikirim ke Ruang Analisis Voter selama 72 jam sebelum masuk ke Pajangan Utama.");
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menerbitkan profil.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A] text-[#EAE8E3] flex flex-col overflow-hidden">
      {/* STICKY TOP HEADER */}
      <header className="shrink-0 h-13 px-4 border-b border-[#262626] bg-[#0A0A0A]/95 backdrop-blur flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          <span>Batal</span>
        </button>

        <span className="text-[11px] font-mono tracking-widest text-emerald-400 uppercase">
          NASKAH ARSIP // {unlockedChar.category}
        </span>

        <button
          type="button"
          disabled={submitting || uploadingAvatar}
          onClick={handlePublishProfile}
          className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-mono font-bold text-xs"
        >
          {submitting ? "Mengirim..." : "Terbitkan >>"}
        </button>
      </header>

      {/* KANVAS NASKAH ARSIP (SCROLLABLE) */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 pt-6 pb-36">
        <div className="max-w-2xl mx-auto space-y-8">
          {errorMsg && (
            <div className="p-3 border border-red-500/50 bg-red-950/30 text-red-200 font-mono text-xs">
              {errorMsg}
            </div>
          )}

          {/* BAB 01: IDENTITAS & POTRET SUBJEK */}
          <section id="sec-identitas" className="space-y-4">
            <input
              type="text"
              value={name}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setName(e.target.value)}
              placeholder="Judul / Nama Lengkap Karakter..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 pb-2 font-serif text-2xl sm:text-3xl font-bold text-white placeholder-zinc-600 outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                value={verseName}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setVerseName(e.target.value)}
                placeholder="Asal Verse / Semesta..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={submitterSocial}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setSubmitterSocial(e.target.value)}
                placeholder="Kontak Pengaju (@username)..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
            </div>

            {/* Potret Subjek Utama (Bingkai 4 Sudut Siku) */}
            <div className="pt-2">
              {profileImg ? (
                <div className="space-y-2">
                  <CornerFramedImage
                    src={profileImg}
                    width={avatarWidth}
                    posX={avatarPos.x}
                    posY={avatarPos.y}
                    onChange={(next) => {
                      if (next.width !== undefined) setAvatarWidth(next.width);
                      if (next.posX !== undefined || next.posY !== undefined) {
                        setAvatarPos((p) => ({ x: next.posX ?? p.x, y: next.posY ?? p.y }));
                      }
                    }}
                    onRemove={() => setProfileImg("")}
                  />
                  <p className="text-center text-[10px] font-mono text-zinc-500">
                    Seret 4 sudut siku untuk ubah skala • Geser tengah gambar untuk atur posisi
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-full py-6 border border-dashed border-[#262626] hover:border-emerald-500/50 flex flex-col items-center justify-center gap-2 text-zinc-500 hover:text-emerald-300 transition"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  <span className="text-xs font-mono">{uploadingAvatar ? "Mengunggah Potret..." : "+ Unggah Potret Utama Karakter"}</span>
                </button>
              )}
              <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
            </div>
          </section>

          {/* BAB 02: TELEMETRI OBJEK (DFNS / DMG / S) */}
          <section id="sec-telemetri" className="pt-4 border-t border-[#262626] space-y-3">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">
              01 // TELEMETRI OBJEK (VS-AFOCS)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                value={dfns}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setDfns(e.target.value)}
                placeholder="DFNS (Ketahanan: misal Ledakan Kota)..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={dmg}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setDmg(e.target.value)}
                placeholder="DMG (Daya Hancur: misal 1 Pulau)..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={speed}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setSpeed(e.target.value)}
                placeholder="Speed (Kecepatan: misal Petir Alami)..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={jangkauan}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setJangkauan(e.target.value)}
                placeholder="Jangkauan Serangan..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
            </div>
          </section>

          {/* BAB 03: NASKAH LATAR BELAKANG */}
          <section id="sec-naskah" className="pt-4 border-t border-[#262626] space-y-2">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">
              02 // LATAR BELAKANG &amp; LORE NARATIF
            </span>
            <textarea
              rows={6}
              value={deskripsi}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Tuliskan latar belakang cerita, asal-usul kekuatan, dan konteks eksistensi karakter..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 outline-none resize-y"
            />
          </section>
          {/* BAB 04: KEMAMPUAN, HAX & PERLENGKAPAN */}
          <section id="sec-abilities" className="pt-4 border-t border-[#262626] space-y-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">
              03 // POWERS, HAX &amp; BATASAN (BAB V VS-AFOCS)
            </span>
            <textarea
              rows={3}
              value={abilitiesFisik}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setAbilitiesFisik(e.target.value)}
              placeholder="Kemampuan Fisik, Bela Diri & Teknis..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none resize-y"
            />
            <textarea
              rows={3}
              value={abilitiesElemen}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setAbilitiesElemen(e.target.value)}
              placeholder="Manipulasi Elemen & Energi..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none resize-y"
            />
            <textarea
              rows={3}
              value={abilitiesHax}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setAbilitiesHax(e.target.value)}
              placeholder="Hax, Pelanggaran Hukum, Resistensi & Syarat Aktivasi (Pemicu Label o)..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none resize-y"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <input
                type="text"
                value={eqStandar}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setEqStandar(e.target.value)}
                placeholder="Perlengkapan Standar..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={eqSituasional}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setEqSituasional(e.target.value)}
                placeholder="Situasional (Pemicu o)..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
              <input
                type="text"
                value={eqWajib}
                onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
                onChange={(e) => setEqWajib(e.target.value)}
                placeholder="Perlengkapan Wajib..."
                className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none"
              />
            </div>
            <textarea
              rows={2}
              value={kelemahan}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setKelemahan(e.target.value)}
              placeholder="Kelemahan Fatal & Batasan Eksistensi (Wajib diisi - Anti-NLF) *"
              className="w-full bg-transparent border-b border-red-900/60 focus:border-red-500 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none resize-y"
            />
          </section>

          {/* BAB 05: LAMPIRAN BUKTI VISUAL (4 SUDUT SIKU) */}
          <section id="sec-bukti" className="pt-4 border-t border-[#262626] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
                04 // LAMPIRAN BUKTI VISUAL ({blocks.length})
              </span>
              <button
                type="button"
                onClick={() => setShowUrlModal(true)}
                className="text-[11px] font-mono text-emerald-400 hover:underline"
              >
                + Sisip via Tautan URL
              </button>
            </div>

            {blocks.length === 0 ? (
              <p className="text-xs font-mono text-zinc-600 py-4 text-center border border-dashed border-[#262626]">
                Gunakan ikon bingkai di bar bawah untuk menyisipkan gambar bukti.
              </p>
            ) : (
              <div className="space-y-6">
                {blocks.map((blk, idx) => (
                  <div key={blk.id}>
                    {blk.uploading ? (
                      <div className="py-8 text-center font-mono text-xs text-emerald-400 border border-[#262626]">
                        Mengunggah lampiran visual...
                      </div>
                    ) : (
                      <CornerFramedImage
                        src={blk.media_url}
                        width={blk.width}
                        posX={blk.posX}
                        posY={blk.posY}
                        caption={blk.claim}
                        onCaptionChange={(val) =>
                          setBlocks((prev) => prev.map((b) => (b.id === blk.id ? { ...b, claim: val } : b)))
                        }
                        onChange={(next) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id === blk.id
                                ? { ...b, width: next.width ?? b.width, posX: next.posX ?? b.posX, posY: next.posY ?? b.posY }
                                : b
                            )
                          )
                        }
                        onMoveUp={idx > 0 ? () => moveBlock(idx, -1) : undefined}
                        onMoveDown={idx < blocks.length - 1 ? () => moveBlock(idx, 1) : undefined}
                        onRemove={() => setBlocks((prev) => prev.filter((b) => b.id !== blk.id))}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={2}
              value={catatanTambahan}
              onFocus={(e) => { activeInputRef.current = e.currentTarget; }}
              onChange={(e) => setCatatanTambahan(e.target.value)}
              placeholder="Catatan Tambahan / Rincian Margin Ø0–Øn (Opsional)..."
              className="w-full bg-transparent border-b border-[#262626] focus:border-emerald-500 py-2 text-xs font-mono text-zinc-300 placeholder-zinc-600 outline-none resize-y"
            />
          </section>
        </div>
      </div>

      {showUrlModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111111] border border-[#262626] p-4 space-y-3">
            <span className="text-xs font-mono font-bold text-emerald-400 block">Sisipkan Tautan Gambar Bukti</span>
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#0A0A0A] border border-[#262626] px-3 py-2 text-xs font-mono text-white outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowUrlModal(false)} className="px-3 py-1.5 text-xs font-mono text-zinc-400">Batal</button>
              <button type="button" onClick={handleInsertUrlImage} className="px-3.5 py-1.5 bg-emerald-500 text-zinc-950 font-mono font-bold text-xs">Sisipkan</button>
            </div>
          </div>
        </div>
      )}

      {showRefDrawer && (
        <div
          style={{ bottom: bottomOffset + 48 + "px" }}
          className="fixed left-0 right-0 z-40 max-h-60 overflow-y-auto bg-[#111111] border-t border-emerald-500/40 px-4 py-3 shadow-2xl"
        >
          <div className="max-w-2xl mx-auto space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-[#262626] pb-1.5">
              <span className="font-mono font-bold text-emerald-400">§ ARSIP KONSEP AWAL &amp; WAWANCARA</span>
              <button type="button" onClick={() => setShowRefDrawer(false)} className="font-mono text-zinc-400 hover:text-white">✕</button>
            </div>
            <p className="font-mono text-[11px] text-zinc-400">
              Subjek Awal: <b className="text-white">{unlockedChar.name}</b> ({unlockedChar.verse_name})
            </p>
            <p className="text-zinc-200 whitespace-pre-line leading-relaxed">{unlockedChar.deskripsi}</p>
            {unlockedChar.interview_note && (
              <div className="pt-2 border-t border-[#262626] text-amber-200/90 whitespace-pre-line">
                <span className="font-mono text-[10px] text-amber-400 block">Transkrip Wawancara:</span>
                {unlockedChar.interview_note}
              </div>
            )}
          </div>
        </div>
      )}

      {showNavDrawer && (
        <div
          style={{ bottom: bottomOffset + 48 + "px" }}
          className="fixed left-0 right-0 z-40 bg-[#111111] border-t border-[#262626] px-4 py-2.5"
        >
          <div className="max-w-2xl mx-auto flex flex-wrap gap-2 text-[11px] font-mono">
            {[
              { id: "sec-identitas", label: "01. Identitas" },
              { id: "sec-telemetri", label: "02. Telemetri" },
              { id: "sec-naskah", label: "03. Latar Belakang" },
              { id: "sec-abilities", label: "04. Abilities & Hax" },
              { id: "sec-bukti", label: "05. Bukti Visual" },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  document.getElementById(nav.id)?.scrollIntoView({ behavior: "smooth" });
                  setShowNavDrawer(false);
                }}
                className="px-2.5 py-1 border border-[#262626] bg-[#0A0A0A] text-zinc-300 hover:border-emerald-500"
              >
                {nav.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        style={{ bottom: bottomOffset + "px" }}
        className="fixed left-0 right-0 z-50 h-12 bg-[#0A0A0A] border-t border-[#262626] px-4 flex items-center justify-between transition-[bottom] duration-75"
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onMouseDown={(e) => { e.preventDefault(); applyTextFormat("B"); }}
            className="w-8 h-8 flex items-center justify-center font-serif font-bold text-sm text-zinc-300 hover:text-white hover:bg-[#1A1A1A] border border-transparent hover:border-[#262626]"
          >
            B
          </button>
          <button
            type="button"
            onMouseDown={(e) => { e.preventDefault(); applyTextFormat("I"); }}
            className="w-8 h-8 flex items-center justify-center font-serif italic text-sm text-zinc-300 hover:text-white hover:bg-[#1A1A1A] border border-transparent hover:border-[#262626]"
          >
            I
          </button>
          <button
            type="button"
            onMouseDown={(e) => { e.preventDefault(); applyTextFormat("U"); }}
            className="w-8 h-8 flex items-center justify-center font-serif underline text-sm text-zinc-300 hover:text-white hover:bg-[#1A1A1A] border border-transparent hover:border-[#262626]"
          >
            U
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleInsertGalleryImage} className="hidden" />
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            aria-label="Sisipkan Gambar"
            className="h-8 px-2.5 flex items-center justify-center border border-[#262626] bg-[#111111] hover:border-emerald-500 text-zinc-200"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="1" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => { setShowRefDrawer(!showRefDrawer); setShowNavDrawer(false); }}
            aria-label="Pengingat Draf Awal"
            className={"h-8 px-3 flex items-center justify-center font-mono font-bold text-sm border " + (showRefDrawer ? "border-emerald-500 bg-emerald-950/50 text-emerald-300" : "border-[#262626] bg-[#111111] text-zinc-200")}
          >
            §
          </button>

          <button
            type="button"
            onClick={() => { setShowNavDrawer(!showNavDrawer); setShowRefDrawer(false); }}
            aria-label="Navigasi Sub-Bab"
            className={"h-8 px-2.5 flex items-center justify-center border " + (showNavDrawer ? "border-emerald-500 bg-emerald-950/50 text-emerald-300" : "border-[#262626] bg-[#111111] text-zinc-200")}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
