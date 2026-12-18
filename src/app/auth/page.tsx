"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();
  const [view, setView] = useState<"main" | "fiksiwiki">("main");
  const [mode, setMode] = useState<"login" | "register" | "forgot" | "reset">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") setLoading(false);
    };

    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", handleVisibility);

    const supabase = getSupabase();
    if (!supabase) {
      return () => {
        window.removeEventListener("pageshow", handlePageShow);
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    }

    const q = new URLSearchParams(window.location.search);
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const isRecovery = q.get("type") === "recovery" || h.get("type") === "recovery";
    const err = q.get("error_description") || h.get("error_description") || q.get("error") || h.get("error");

    if (err) {
      setMsg(`Gagal: ${decodeURIComponent(err.replace(/\+/g, " "))}`);
      setLoading(false);
    }

    if (isRecovery) {
      setView("fiksiwiki");
      setMode("reset");
    } else {
      supabase.auth.getSession().then(({ data, error }) => {
        if (error) setMsg(`Session error: ${error.message}`);
        else if (data.session) router.replace("/");
      });
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setView("fiksiwiki");
        setMode("reset");
        setMsg("Silakan masukkan kata sandi baru Anda.");
      } else if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session && !isRecovery) {
        router.replace("/");
      }
    });

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibility);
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
    if (error) {
      setMsg(error.message);
      setLoading(false);
    }
  }

  async function handleFiksiWikiAuth(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return setMsg("Konfigurasi Supabase belum aktif.");
    setLoading(true);
    setMsg("");

    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: username.trim() } },
      });
      if (error) setMsg(error.message);
      else if (data?.session) {
        router.replace("/");
      } else {
        setMode("login");
        setMsg("Lakukan verifikasi di inbox email untuk mengonfirmasi akunmu...");
      }
    } else if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?type=recovery`,
      });
      if (error) setMsg(error.message);
      else setMsg("Tautan pemulihan telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.");
    } else if (mode === "reset") {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) setMsg(error.message);
      else {
        setMsg("Kata sandi berhasil diperbarui. Mengalihkan...");
        setTimeout(() => router.replace("/"), 1000);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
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
            <button type="button" onClick={() => { setView("main"); setMode("login"); setMsg(""); setLoading(false); }} className="hover:text-white">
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

            <button
              type="button"
              onClick={handleGoogleOAuth}
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono text-xs font-bold hover:bg-white transition-colors"
            >
              {loading ? "Menghubungkan..." : "Lanjutkan dengan Google"}
            </button>

            <div className="my-5 flex items-center gap-3 text-[11px] font-mono text-[#EAE8E3]/35">
              <span className="h-px flex-1 bg-[#262626]" />
              <span>ATAU</span>
              <span className="h-px flex-1 bg-[#262626]" />
            </div>

            <button
              type="button"
              onClick={() => { setView("fiksiwiki"); setMode("login"); setMsg(""); }}
              className="w-full p-4 border border-[#262626] bg-[#111111] hover:border-[#525252] flex items-center justify-between text-left transition-colors"
            >
              <span className="font-serif text-sm font-semibold text-[#EAE8E3]">FiksiWiki Account</span>
              <span className="font-mono text-xs text-[#EAE8E3]/50">→</span>
            </button>

            <div className="mt-8 text-center">
              <Link href="/" className="text-xs font-mono text-[#EAE8E3]/50 underline underline-offset-4 hover:text-white">
                Lanjutkan sebagai Tamu
              </Link>
            </div>
          </div>
        )}

        {view === "fiksiwiki" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-5">
              {mode === "forgot" ? "Pulihkan Akun" : mode === "reset" ? "Kata Sandi Baru" : "FiksiWiki Account"}
            </h1>

            {(mode === "login" || mode === "register") && (
              <div className="flex gap-5 border-b border-[#262626] mb-5 text-xs font-mono">
                <button type="button" onClick={() => { setMode("login"); setMsg(""); }} className={mode === "login" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}>
                  Masuk
                </button>
                <button type="button" onClick={() => { setMode("register"); setMsg(""); }} className={mode === "register" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}>
                  Daftar
                </button>
              </div>
            )}

            <form onSubmit={handleFiksiWikiAuth} className="space-y-3.5 text-xs">
              {mode === "register" && (
                <div>
                  <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Username</label>
                  <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]" />
                </div>
              )}

              {mode !== "reset" && (
                <div>
                  <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Email</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]" />
                </div>
              )}

              {mode !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-mono text-[11px] text-[#EAE8E3]/55">
                      {mode === "reset" ? "Kata Sandi Baru" : "Kata Sandi"}
                    </label>
                    {mode === "login" && (
                      <button type="button" onClick={() => { setMode("forgot"); setMsg(""); }} className="font-mono text-[10px] text-[#EAE8E3]/55 underline underline-offset-4 hover:text-white">
                        Lupa kata sandi?
                      </button>
                    )}
                  </div>
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]" />
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full py-3 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono font-bold hover:bg-white transition-colors">
                {loading
                  ? "Memproses..."
                  : mode === "login"
                  ? "Masuk"
                  : mode === "register"
                  ? "Daftar"
                  : mode === "forgot"
                  ? "Kirim Tautan Pemulihan"
                  : "Simpan Kata Sandi Baru"}
              </button>

              {(mode === "forgot" || mode === "reset") && (
                <div className="pt-2 text-center">
                  <button type="button" onClick={() => { setMode("login"); setMsg(""); }} className="font-mono text-[11px] text-[#EAE8E3]/55 underline underline-offset-4 hover:text-white">
                    Kembali ke halaman Masuk
                  </button>
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      <footer className="w-full max-w-sm mx-auto pt-6 border-t border-[#262626] text-[11px] font-mono text-[#EAE8E3]/40 text-center">
        FiksiWiki • VS-AFOCS
      </footer>
    </main>
  );
}
