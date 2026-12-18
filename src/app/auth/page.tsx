"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();
  const blockRedirect = useRef(false);
  const [view, setView] = useState<"main" | "fiksiwiki">("main");
  const [mode, setMode] = useState<"login" | "register" | "saved">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    const onVis = () => { if (document.visibilityState === "visible") setLoading(false); };
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onVis);

    const supabase = getSupabase();
    if (!supabase) return () => {
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onVis);
    };

    const q = new URLSearchParams(window.location.search);
    const err = q.get("error_description") || q.get("error");
    if (err) { setMsg(`Gagal: ${decodeURIComponent(err.replace(/\+/g, " "))}`); setLoading(false); }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session && !blockRedirect.current) router.replace("/");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session && !blockRedirect.current) {
        router.replace("/");
      }
    });

    return () => {
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onVis);
      sub.subscription.unsubscribe();
    };
  }, [router]);

  async function handleGoogleOAuth() {
    const supabase = getSupabase();
    if (!supabase) return setMsg("Konfigurasi Supabase belum aktif.");
    setLoading(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth` },
    });
    if (error) { setMsg(error.message); setLoading(false); }
  }

  function downloadRecoveryFile(uname: string, code: string) {
    const text = `=== KARTU AKUN FIKSIWIKI ===\nUsername       : @${uname}\nKode Pemulihan : ${code}\nTanggal Dibuat : ${new Date().toLocaleDateString("id-ID")}\n\nSimpan file ini di perangkat Anda sebagai bukti kepemilikan akun FiksiWiki.`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FiksiWiki-Akun-${uname}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFiksiWikiAuth(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return setMsg("Konfigurasi Supabase belum aktif.");

    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (cleanUser.length < 3) {
      return setMsg("Username minimal 3 karakter (huruf, angka, atau garis bawah _).");
    }

    setLoading(true);
    setMsg("");
    const internalEmail = `${cleanUser}@fiksiwiki.local`;

    if (mode === "register") {
      const code = `FW-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      blockRedirect.current = true;
      const { error } = await supabase.auth.signUp({
        email: internalEmail,
        password,
        options: { data: { username: cleanUser, recovery_code: code } },
      });
      if (error) {
        blockRedirect.current = false;
        setMsg(error.message.includes("already registered") ? "Username sudah dipakai, pilih username lain." : error.message);
      } else {
        setRecoveryCode(code);
        setMode("saved");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: internalEmail, password });
      if (error) setMsg("Username atau kata sandi salah.");
      else router.replace("/");
    }
    setLoading(false);
  }

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10 flex flex-col justify-between">
      <div className="w-full max-w-sm mx-auto">
        <nav className="mb-10 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/55 border-b border-[#262626] pb-3">
          {view === "main" ? (
            <Link href="/" className="hover:text-white">← Kembali</Link>
          ) : (
            <button type="button" onClick={() => { blockRedirect.current = false; setView("main"); setMode("login"); setMsg(""); }} className="hover:text-white">
              ← Pilih metode
            </button>
          )}
          <span>FIKSIWIKI</span>
        </nav>

        {msg && (
          <div className="mb-6 p-3 border border-amber-500/40 bg-amber-500/10 font-mono text-[11px] text-amber-300 break-words">
            {msg}
          </div>
        )}

        {view === "main" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-6">Masuk ke Arsip</h1>
            <button type="button" onClick={handleGoogleOAuth} disabled={loading} className="w-full py-3.5 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono text-xs font-bold hover:bg-white transition-colors">
              {loading ? "Menghubungkan..." : "Lanjutkan dengan Google"}
            </button>
            <div className="my-5 flex items-center gap-3 text-[11px] font-mono text-[#EAE8E3]/35">
              <span className="h-px flex-1 bg-[#262626]" />
              <span>ATAU</span>
              <span className="h-px flex-1 bg-[#262626]" />
            </div>
            <button type="button" onClick={() => { setView("fiksiwiki"); setMode("login"); setMsg(""); }} className="w-full p-4 border border-[#262626] bg-[#111111] hover:border-[#525252] flex items-center justify-between text-left transition-colors">
              <span className="font-serif text-sm font-semibold text-[#EAE8E3]">FiksiWiki Account</span>
              <span className="font-mono text-xs text-[#EAE8E3]/50">→</span>
            </button>
            <div className="mt-5">
              <button type="button" onClick={() => setShowInfo(!showInfo)} className="text-[11px] font-mono text-[#EAE8E3]/45 hover:text-[#EAE8E3] underline underline-offset-4">
                {showInfo ? "Sembunyikan info metode ▲" : "Perbedaan metode masuk? ▼"}
              </button>
              {showInfo && (
                <div className="mt-3 p-3 border border-[#262626] bg-[#111111] text-[11px] font-mono text-[#EAE8E3]/65 space-y-2 leading-relaxed">
                  <div><span className="text-[#EAE8E3]">• Google:</span> Jalur utama pengajuan karakter & pengelolaan koin arsip.</div>
                  <div><span className="text-[#EAE8E3]">• FiksiWiki Account:</span> Akun internal tanpa email untuk partisipasi penilaian kualitas arsip & diskusi komunitas.</div>
                </div>
              )}
            </div>
            <div className="mt-6 text-center">
              <Link href="/" className="text-xs font-mono text-[#EAE8E3]/50 underline underline-offset-4 hover:text-white">
                Lanjutkan sebagai Tamu
              </Link>
            </div>
          </div>
        )}

        {view === "fiksiwiki" && mode !== "saved" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-5">FiksiWiki Account</h1>
            <div className="flex gap-5 border-b border-[#262626] mb-5 text-xs font-mono">
              <button type="button" onClick={() => { setMode("login"); setMsg(""); }} className={mode === "login" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}>
                Masuk
              </button>
              <button type="button" onClick={() => { setMode("register"); setMsg(""); }} className={mode === "register" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}>
                Daftar Baru
              </button>
            </div>

            <form onSubmit={handleFiksiWikiAuth} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Username</label>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  placeholder="contoh: penilai_arsip"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Kata Sandi</label>
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono font-bold hover:bg-white transition-colors">
                {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
              </button>
            </form>
          </div>
        )}

        {view === "fiksiwiki" && mode === "saved" && (
          <div className="p-4 border border-emerald-500/40 bg-emerald-500/5 space-y-4">
            <div>
              <span className="font-mono text-[10px] text-emerald-400 uppercase">Akun Aktif</span>
              <h2 className="font-serif text-xl font-bold text-[#EAE8E3] mt-0.5">Simpan Kartu Akun ke HP</h2>
              <p className="text-xs text-[#EAE8E3]/70 mt-1">
                Karena akun ini dibuat tanpa email, simpan kartu di bawah ke memori perangkat Anda.
              </p>
            </div>
            <div className="p-3 bg-[#0A0A0A] border border-[#262626] font-mono text-xs space-y-1.5">
              <div><span className="text-[#EAE8E3]/45">Username:</span> @{username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "")}</div>
              <div><span className="text-[#EAE8E3]/45">Kode Pemulihan:</span> <span className="text-amber-300 font-bold">{recoveryCode}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
              <button type="button" onClick={() => navigator.clipboard.writeText(recoveryCode)} className="py-2.5 px-3 border border-[#333333] bg-[#111111] hover:border-white">
                Salin Kode
              </button>
              <button type="button" onClick={() => downloadRecoveryFile(username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""), recoveryCode)} className="py-2.5 px-3 border border-[#333333] bg-[#111111] hover:border-white">
                Simpan .TXT
              </button>
            </div>
            <button type="button" onClick={() => { blockRedirect.current = false; router.replace("/"); }} className="w-full py-3 bg-[#EAE8E3] text-[#0A0A0A] font-mono text-xs font-bold hover:bg-white">
              Masuk ke Beranda →
            </button>
          </div>
        )}
      </div>

      <footer className="w-full max-w-sm mx-auto pt-6 border-t border-[#262626] text-[11px] font-mono text-[#EAE8E3]/40 text-center">
        FiksiWiki • VS-AFOCS
      </footer>
    </main>
  );
}
