"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();
  const [method, setMethod] = useState<"choose" | "gmail" | "fiksiwiki">("choose");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const errDesc =
      searchParams.get("error_description") ||
      hashParams.get("error_description") ||
      searchParams.get("error") ||
      hashParams.get("error");

    if (errDesc) {
      setMsg(`Gagal masuk: ${decodeURIComponent(errDesc.replace(/\+/g, " "))}`);
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setMsg(`Session error: ${error.message}`);
      else if (data.session) router.replace("/");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session) {
        router.replace("/");
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [router]);

  async function handleFiksiWikiAuth(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      setMsg("Konfigurasi Supabase belum aktif.");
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
        setMsg("Akun dibuat. Mengalihkan...");
        setTimeout(() => router.replace("/"), 800);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else router.replace("/");
    }
    setLoading(false);
  }

  async function handleGmailOAuth() {
    const supabase = getSupabase();
    if (!supabase) {
      setMsg("Konfigurasi Supabase belum aktif.");
      return;
    }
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

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10 flex flex-col justify-between">
      <div className="w-full max-w-sm mx-auto">
        <nav className="mb-10 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/55 border-b border-[#262626] pb-3">
          {method === "choose" ? (
            <Link href="/" className="hover:text-white">← Kembali</Link>
          ) : (
            <button
              type="button"
              onClick={() => { setMethod("choose"); setMsg(""); setLoading(false); }}
              className="hover:text-white"
            >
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

        {method === "choose" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-6">Pilih Metode</h1>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => { setMethod("gmail"); setMsg(""); }}
                className="w-full p-4 border border-[#262626] bg-[#111111] hover:border-[#525252] flex items-center justify-between text-left transition-colors"
              >
                <span className="font-serif text-base font-semibold text-[#EAE8E3]">Gmail Account</span>
                <span className="font-mono text-xs text-[#EAE8E3]/50">→</span>
              </button>

              <button
                type="button"
                onClick={() => { setMethod("fiksiwiki"); setMsg(""); }}
                className="w-full p-4 border border-[#262626] bg-[#111111] hover:border-[#525252] flex items-center justify-between text-left transition-colors"
              >
                <span className="font-serif text-base font-semibold text-[#EAE8E3]">FiksiWiki Account</span>
                <span className="font-mono text-xs text-[#EAE8E3]/50">→</span>
              </button>
            </div>

            <div className="mt-8 text-center">
              <Link href="/" className="text-xs font-mono text-[#EAE8E3]/50 underline underline-offset-4 hover:text-white">
                Lanjutkan sebagai Tamu
              </Link>
            </div>
          </div>
        )}

        {method === "gmail" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-6">Gmail Account</h1>
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGmailOAuth}
                disabled={loading}
                className="w-full py-3 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono text-xs font-bold hover:bg-white transition-colors"
              >
                {loading ? "Menghubungkan..." : "Masuk dengan Gmail"}
              </button>

              <button
                type="button"
                onClick={handleGmailOAuth}
                disabled={loading}
                className="w-full py-3 px-4 border border-[#262626] bg-[#111111] hover:border-[#525252] font-mono text-xs text-[#EAE8E3] transition-colors"
              >
                {loading ? "Menghubungkan..." : "Daftar dengan Gmail"}
              </button>
            </div>
          </div>
        )}

        {method === "fiksiwiki" && (
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#EAE8E3] mb-5">FiksiWiki Account</h1>

            <div className="flex gap-5 border-b border-[#262626] mb-5 text-xs font-mono">
              <button
                type="button"
                onClick={() => { setMode("login"); setMsg(""); }}
                className={mode === "login" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => { setMode("register"); setMsg(""); }}
                className={mode === "register" ? "pb-2 border-b-2 border-[#EAE8E3] text-white" : "pb-2 text-[#EAE8E3]/45"}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={handleFiksiWikiAuth} className="space-y-3.5 text-xs">
              {mode === "register" && (
                <div>
                  <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                  />
                </div>
              )}

              <div>
                <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#EAE8E3]/55 mb-1">Kata Sandi</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-[#262626] px-3 py-2.5 text-[#EAE8E3] focus:outline-none focus:border-[#525252]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#EAE8E3] text-[#0A0A0A] font-mono font-bold hover:bg-white transition-colors"
              >
                {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
              </button>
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
