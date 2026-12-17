"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key);
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleFiksiWikiAuth(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      setMsg("Konfigurasi Supabase belum terpasang di Environment Variables Vercel.");
      return;
    }
    setLoading(true);
    setMsg("");

    if (mode === "register") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: username.trim() } },
      });
      if (error) setMsg(error.message);
      else {
        setMsg("Akun FiksiWiki berhasil dibuat! Mengalihkan ke indeks...");
        setTimeout(() => router.push("/"), 1000);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else router.push("/");
    }
    setLoading(false);
  }

  async function handleGmailLogin() {
    const supabase = getSupabase();
    if (!supabase) {
      setMsg("Konfigurasi Supabase belum terpasang di Environment Variables Vercel.");
      return;
    }
    setLoading(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/" },
    });
    if (error) {
      setMsg(error.message);
      setLoading(false);
    }
  }

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10">
      <div className="w-full max-w-md mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/60 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Mode Guest (Kembali)</Link>
          <span>GERBANG AKUN • VOL. 01</span>
        </nav>

        <header className="pb-5 border-b border-[#262626]">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#EAE8E3]/45 mb-1">IDENTITAS ARSIP FIKSIWIKI</p>
          <h1 className="font-serif text-2xl font-bold text-[#EAE8E3]">Pilih Jalur Akses Akun</h1>
          <p className="mt-2 text-xs text-[#EAE8E3]/70 leading-relaxed">
            Setiap jalur memiliki fungsi berbeda demi menjaga objektivitas arsip dan mencegah konflik kepentingan.
          </p>
        </header>

        <section className="py-5 border-b border-[#262626]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-amber-400">JALUR PENGAJU KARYA</span>
            <span className="font-mono text-[10px] px-2 py-0.5 border border-[#262626] text-[#EAE8E3]/70">MODAL +3 KOIN</span>
          </div>
          <p className="text-xs text-[#EAE8E3]/75 mb-3">
            <strong>Gmail Account:</strong> Hak eksklusif mengajukan profil karakter, verse/kosmologi, karya fiksi, serta berdiskusi di <em>Threads</em>.
          </p>
          <button
            type="button"
            onClick={handleGmailLogin}
            disabled={loading}
            className="w-full py-2.5 px-4 border border-[#404040] bg-[#141414] hover:bg-[#1F1F1F] text-xs font-mono tracking-wide transition-colors"
          >
            Masuk / Daftar dengan Gmail →
          </button>
        </section>

        <section className="py-5 border-b border-[#262626]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-emerald-400">JALUR KURATOR &amp; VOTING SCP</span>
            <span className="font-mono text-[10px] px-2 py-0.5 border border-[#262626] text-[#EAE8E3]/70">HAK VOTE ▲/▼</span>
          </div>
          <p className="text-xs text-[#EAE8E3]/75 mb-4">
            <strong>FiksiWiki Account:</strong> Hak eksklusif memberi <em>Upvote/Downvote</em> kualitas arsip (ala SCP) dan ikut <em>Threads</em>.
          </p>

          <div className="flex gap-4 border-b border-[#262626] mb-4 text-xs font-mono">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={mode === "login" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/50"}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={mode === "register" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/50"}
            >
              Daftar Baru
            </button>
          </div>

          <form onSubmit={handleFiksiWikiAuth} className="space-y-3 text-xs">
            {mode === "register" && (
              <div>
                <label className="block font-mono text-[11px] text-[#EAE8E3]/60 mb-1">Username Penulis / Voter</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="contoh: arsip_naratif"
                  className="w-full bg-[#121212] border border-[#262626] px-3 py-2 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                />
              </div>
            )}
            <div>
              <label className="block font-mono text-[11px] text-[#EAE8E3]/60 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full bg-[#121212] border border-[#262626] px-3 py-2 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] text-[#EAE8E3]/60 mb-1">Kata Sandi</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full bg-[#121212] border border-[#262626] px-3 py-2 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
              />
            </div>

            {msg && <p className="font-mono text-[11px] text-amber-300">{msg}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono font-bold hover:bg-white transition-colors"
            >
              {loading ? "Memproses..." : mode === "login" ? "Masuk ke FiksiWiki Account" : "Buat FiksiWiki Account"}
            </button>
          </form>
        </section>

        <section className="pt-4 text-center">
          <Link href="/" className="text-xs font-mono text-[#EAE8E3]/55 underline underline-offset-4 hover:text-white">
            Lanjutkan Menjelajah sebagai Guest (Hanya Baca)
          </Link>
        </section>
      </div>
    </main>
  );
}
