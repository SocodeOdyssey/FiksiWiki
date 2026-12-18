"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const FOUNDER_EMAIL = process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "";

interface Thread {
  id: string;
  title: string;
  category: string;
  content: string;
  image_url?: string | null;
  author_id: string;
  author_name: string;
  author_email?: string | null;
  created_at: string;
}

interface Reply {
  id: string;
  thread_id: string;
  content: string;
  image_url?: string | null;
  author_id: string;
  author_name: string;
  author_email?: string | null;
  created_at: string;
}

const PRESET_CATEGORIES = ["Debat VS", "Revisi Tier", "Bedah Lore", "Umum", "Custom"];

export default function ForumPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingThread, setEditingThread] = useState<Thread | null>(null);
  const [title, setTitle] = useState("");
  const [selectedCat, setSelectedCat] = useState("Debat VS");
  const [customCat, setCustomCat] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const isFounder =
    Boolean(user?.email) &&
    FOUNDER_EMAIL.toLowerCase() === user.email.toLowerCase();

  useEffect(() => {
    initUserAndThreads();
  }, []);

  async function initUserAndThreads() {
    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData?.user || null;
    setUser(currentUser);

    if (currentUser) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .single();
      setProfile(prof);
    }
    await fetchThreads();
  }

  async function fetchThreads() {
    setLoading(true);
    const { data } = await supabase
      .from("forum_threads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);
    if (data) setThreads(data);
    setLoading(false);
  }

  async function openThread(thread: Thread) {
    setActiveThread(thread);
    setLoadingReplies(true);
    const { data } = await supabase
      .from("forum_replies")
      .select("*")
      .eq("thread_id", thread.id)
      .order("created_at", { ascending: true })
      .limit(100);
    if (data) setReplies(data);
    setLoadingReplies(false);
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }
  function openCreateModal() {
    setEditingThread(null);
    setTitle("");
    setSelectedCat("Debat VS");
    setCustomCat("");
    setContent("");
    setShowModal(true);
  }

  function openEditModal(e: React.MouseEvent, thread: Thread) {
    e.stopPropagation();
    setEditingThread(thread);
    setTitle(thread.title);
    if (["Debat VS", "Revisi Tier", "Bedah Lore", "Umum"].includes(thread.category)) {
      setSelectedCat(thread.category);
      setCustomCat("");
    } else {
      setSelectedCat("Custom");
      setCustomCat(thread.category);
    }
    setContent(thread.content);
    setShowModal(true);
  }

  async function handleSaveThread(e: React.FormEvent) {
    e.preventDefault();
    if (!user || profile?.is_banned) return;
    const finalCategory =
      selectedCat === "Custom" ? customCat.trim() || "Custom" : selectedCat;
    if (!title.trim() || !content.trim()) return;

    setSubmitting(true);
    if (editingThread && isFounder) {
      const { error } = await supabase
        .from("forum_threads")
        .update({
          title: title.trim(),
          category: finalCategory,
          content: content.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingThread.id);
      if (!error) {
        setShowModal(false);
        await fetchThreads();
        if (activeThread?.id === editingThread.id) {
          setActiveThread({
            ...editingThread,
            title: title.trim(),
            category: finalCategory,
            content: content.trim(),
          });
        }
      }
    } else {
      const authorName =
        profile?.username ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Pengguna";
      const { error } = await supabase.from("forum_threads").insert({
        title: title.trim(),
        category: finalCategory,
        content: content.trim(),
        author_id: user.id,
        author_name: authorName,
        author_email: user.email,
      });
      if (!error) {
        setShowModal(false);
        await fetchThreads();
      }
    }
    setSubmitting(false);
  }

  async function handleDeleteThread(e: React.MouseEvent, threadId: string) {
    e.stopPropagation();
    if (!isFounder) return;
    if (!confirm("Hapus threads ini beserta seluruh isi chat di dalamnya?")) return;
    const { error } = await supabase
      .from("forum_threads")
      .delete()
      .eq("id", threadId);
    if (!error) {
      if (activeThread?.id === threadId) setActiveThread(null);
      await fetchThreads();
    }
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeThread || profile?.is_banned || !chatInput.trim()) return;

    setSendingReply(true);
    const authorName =
      profile?.username ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "Pengguna";

    const { data, error } = await supabase
      .from("forum_replies")
      .insert({
        thread_id: activeThread.id,
        content: chatInput.trim(),
        author_id: user.id,
        author_name: authorName,
        author_email: user.email,
      })
      .select()
      .single();

    if (!error && data) {
      setReplies((prev) => [...prev, data]);
      setChatInput("");
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
    setSendingReply(false);
  }

  async function handleDeleteReply(replyId: string) {
    if (!isFounder) return;
    const { error } = await supabase
      .from("forum_replies")
      .delete()
      .eq("id", replyId);
    if (!error) {
      setReplies((prev) => prev.filter((r) => r.id !== replyId));
    }
  }

  const checkAuthorIsFounder = (email?: string | null) =>
    Boolean(email) && FOUNDER_EMAIL.toLowerCase() === email!.toLowerCase();
  return (
    <main className="min-h-screen bg-[#0a0a0c] text-zinc-100 pb-24">
      <style jsx>{`
        @keyframes blinkBar {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        .blinking-cursor {
          animation: blinkBar 1s infinite;
        }
      `}</style>

      <div className="max-w-3xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-6">
          <Link href="/" className="hover:text-white transition">
            ← Beranda FiksiWiki
          </Link>
          <span>IV. FORUM DISKUSI</span>
        </div>

        {!activeThread ? (
          <>
            <header className="mb-4">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Selamat datang di Forum!
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Ruang diskusi lore, debat skala naratif, dan pengajuan revisi VS-AFOCS.
              </p>
            </header>

            <hr className="border-zinc-800 my-4" />

            <div className="flex items-center justify-between mb-6">
              {user && !profile?.is_banned ? (
                <button
                  onClick={openCreateModal}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition shadow-sm"
                >
                  + Threads
                </button>
              ) : (
                <div className="text-xs text-zinc-500">
                  {profile?.is_banned
                    ? "Akun kamu dibatasi dari membuat threads."
                    : "Masuk dengan akun FiksiWiki / Google di Beranda untuk membuat + Threads."}
                </div>
              )}
              <span className="text-xs text-zinc-500">{threads.length} Threads</span>
            </div>

            {loading ? (
              <p className="text-sm text-zinc-500 py-8 text-center">Memuat threads...</p>
            ) : threads.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-500">
                Belum ada threads diskusi. Jadilah yang pertama membuka topik!
              </div>
            ) : (
              <div className="space-y-3">
                {threads.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => openThread(t)}
                    className="cursor-pointer rounded-xl border border-zinc-800/90 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700 p-4 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-1.5">
                          #{t.category}
                        </span>
                        <h2 className="text-base font-semibold text-white leading-snug">
                          {t.title}
                        </h2>
                      </div>
                      {isFounder && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => openEditModal(e, t)}
                            className="text-[11px] px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-300"
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => handleDeleteThread(e, t.id)}
                            className="text-[11px] px-2 py-1 rounded bg-red-950/70 hover:bg-red-900 text-red-300"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-2">{t.content}</p>
                    <div className="flex items-center gap-2 mt-3 text-[11px] text-zinc-500">
                      <span className="text-zinc-300 font-medium">@{t.author_name}</span>
                      {checkAuthorIsFounder(t.author_email) && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px]">
                          Founder
                        </span>
                      )}
                      <span>•</span>
                      <span>
                        {new Date(t.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col h-[calc(100vh-7rem)]">
            <div className="border-b border-zinc-800 pb-3 mb-3 flex items-start justify-between gap-2">
              <div>
                <button
                  onClick={() => setActiveThread(null)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 mb-1.5 inline-block"
                >
                  ← Kembali ke Daftar Threads
                </button>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    #{activeThread.category}
                  </span>
                  <h1 className="text-lg font-bold text-white">{activeThread.title}</h1>
                </div>
              </div>
              {isFounder && (
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={(e) => openEditModal(e, activeThread)}
                    className="text-xs px-2.5 py-1 rounded bg-zinc-800 text-amber-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => handleDeleteThread(e, activeThread.id)}
                    className="text-xs px-2.5 py-1 rounded bg-red-950 text-red-300"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
              <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-3.5">
                <div className="flex items-center gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-indigo-300">@{activeThread.author_name}</span>
                  {checkAuthorIsFounder(activeThread.author_email) && (
                    <span className="px-1.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                      Founder
                    </span>
                  )}
                  <span className="text-[10px] text-zinc-500">• Pembuka Thread</span>
                </div>
                <p className="text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {activeThread.content}
                </p>
              </div>
              {loadingReplies ? (
                <p className="text-xs text-zinc-500 text-center py-4">Memuat percakapan...</p>
              ) : (
                replies.map((r) => (
                  <div
                    key={r.id}
                    className="group flex items-start justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-zinc-900/60"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-zinc-200">@{r.author_name}</span>
                        {checkAuthorIsFounder(r.author_email) && (
                          <span className="px-1.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                            Founder
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-600">
                          {new Date(r.created_at).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-300 whitespace-pre-wrap mt-0.5 leading-relaxed">
                        {r.content}
                      </p>
                    </div>
                    {isFounder && (
                      <button
                        onClick={() => handleDeleteReply(r.id)}
                        className="text-[10px] text-red-400 hover:text-red-300 shrink-0 px-1.5 py-0.5"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {user && !profile?.is_banned ? (
              <form onSubmit={handleSendReply} className="mt-2 pt-2 border-t border-zinc-800/80">
                <div className="relative flex items-center rounded-xl bg-zinc-900 border border-zinc-700/80 focus-within:border-indigo-500 px-3.5 py-2.5">
                  {!chatInput && !isFocused && (
                    <div className="pointer-events-none absolute left-3.5 flex items-center text-sm text-zinc-500 select-none">
                      <span className="inline-block w-[2px] h-4 bg-indigo-400 mr-1.5 blinking-cursor" />
                      <span>ketik pesan...</span>
                    </div>
                  )}
                  <input
                    type="text"
                    value={chatInput}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onChange={(e) => setChatInput(e.target.value)}
                    maxLength={4000}
                    className="w-full bg-transparent text-sm text-white focus:outline-none pr-16"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !chatInput.trim()}
                    className="ml-2 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-semibold text-white transition shrink-0"
                  >
                    Kirim
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-2 pt-3 border-t border-zinc-800 text-center text-xs text-zinc-500">
                Masuk dengan akun FiksiWiki / Google untuk ikut mengirim pesan.
              </div>
            )}
          </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveThread}
            className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {editingThread ? "Edit Threads (Founder)" : "Buat Threads Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Tutup ✕
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nama Threads</label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Analisis Kosmologi Verse X..."
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Jenis Threads</label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                      selectedCat === cat
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {selectedCat === "Custom" && (
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={customCat}
                  onChange={(e) => setCustomCat(e.target.value)}
                  placeholder="Tulis jenis kategori custom..."
                  className="mt-2 w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Pesan Pembuka</label>
              <textarea
                required
                rows={4}
                maxLength={5000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tulis topik atau argumen pembuka diskusi..."
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs text-zinc-400 hover:text-white"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white disabled:opacity-50"
              >
                {submitting ? "Menyimpan..." : editingThread ? "Simpan Perubahan" : "Terbitkan Threads"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
