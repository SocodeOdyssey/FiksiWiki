import Link from "next/link";
import { EXISTENCE_LAYERS } from "@/data/existenceData";
import VerseDirectory from "@/components/VerseDirectory";

export default function ExistencePage() {
  return (
    <main className="min-h-screen bg-[#0D0D0D] text-[#EAE8E3] px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between border-b border-[#262626] pb-4 mb-6 font-mono text-xs">
          <Link href="/" className="text-[#EAE8E3]/70 hover:text-white">← Indeks Utama</Link>
          <span className="text-[#EAE8E3]/50">BAB II • VS-AFOCS</span>
        </div>

        <header className="mb-8">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#DC2626] uppercase mb-2">Kamus Variabel Eksistensi & Struktur Verse</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">II. Existence (Wadah Eksistensi)</h1>
          <p className="mt-2 text-xs sm:text-sm text-[#EAE8E3]/75 leading-relaxed">
            Pemisahan mutlak antara skala dampak kekuatan (<strong className="text-white">Tier</strong>) dan wujud keberadaan (<strong className="text-white">Wadah Eksistensi</strong>) di dalam tanda kurung.
          </p>
        </header>

        <section className="mb-10">
          <div className="flex items-center justify-between border-b border-[#262626] pb-2 mb-4 font-mono text-[11px] text-[#EAE8E3]/60">
            <span>KAMUS 11 LAPISAN WADAH BAKU</span>
            <span>(P) — (U²)</span>
          </div>
          <div className="divide-y divide-[#1F1F1F] border border-[#262626] rounded-md bg-[#111111]/60">
            {EXISTENCE_LAYERS.map((layer) => (
              <div key={layer.code} className="p-3.5 flex items-start gap-3.5">
                <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-1 rounded shrink-0 w-12 text-center">
                  {layer.code}
                </span>
                <div>
                  <h2 className="font-serif text-sm font-semibold text-white">{layer.name}</h2>
                  <p className="text-xs text-[#EAE8E3]/70 mt-1 leading-relaxed">{layer.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10 border border-[#262626] rounded-md bg-[#121212] p-4 sm:p-5">
          <p className="font-mono text-[10px] tracking-widest text-amber-400 uppercase mb-1">Aturan Khusus Eksistensi Dimensi</p>
          <h2 className="font-serif text-lg font-bold text-white mb-2">Notasi Sub-Dimensi (.A / .B + Jenis Dimensi)</h2>
          <p className="text-xs text-[#EAE8E3]/75 leading-relaxed mb-3">
            Digunakan apabila kemampuan atau keberadaan karakter terikat pada ruang dimensi khusus di dalam suatu wadah utama.
          </p>
          <div className="bg-[#0A0A0A] border border-[#262626] rounded p-3 font-mono text-xs text-center text-amber-300 mb-3">
            Tier 6²o.Bm High (U)
          </div>
          <ul className="space-y-1.5 text-xs text-[#EAE8E3]/80">
            <li><strong className="text-white font-mono">Titik (.)</strong> — Pemisah antara notasi tier dengan kode spesifikasi dimensi.</li>
            <li><strong className="text-white font-mono">A / B</strong> — <code className="text-amber-300">A</code> = Dimensi Terbatas (Finite), <code className="text-amber-300">B</code> = Dimensi Tak Terbatas (Infinite).</li>
            <li><strong className="text-white font-mono">Inisial Jenis Dimensi</strong> — Mengikuti klaim narasi (misal: <code className="text-amber-300">m</code> = Mirror, <code className="text-amber-300">s</code> = Shadow, <code className="text-amber-300">r</code> = Reality).</li>
            <li><strong className="text-white font-mono">Wadah Akhir (U)</strong> — Pijakan eksistensi utama tetap berada di Universe.</li>
          </ul>
        </section>

        <VerseDirectory />
      </div>
    </main>
  );
}
