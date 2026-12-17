import Link from "next/link";

export default function RulesPage() {
  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10">
      <div className="w-full max-w-xl mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/60 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Kembali ke Indeks Utama</Link>
          <span>REGULASI • VOL. 01</span>
        </nav>

        <header className="pb-6 border-b border-[#262626]">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#EAE8E3]/45 mb-2">ENSIKLOPEDIA LITERASI NARATIF • SISTEM VS-AFOCS</p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#EAE8E3]">Aturan, Pedoman &amp; Tata Tertib Arsip</h1>
          <p className="mt-3 text-xs sm:text-sm text-[#EAE8E3]/75 leading-relaxed">Standar kurasi, ekonomi koin kontribusi, validasi skala naratif, pembatasan AI, serta etika komunikasi diskusi di FiksiWiki.</p>
        </header>

        <div className="divide-y divide-[#262626] text-xs sm:text-sm leading-relaxed text-[#EAE8E3]/85">
          <section className="py-6">
            <span className="font-mono text-[11px] text-[#EAE8E3]/50">PASAL I</span>
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mt-0.5 mb-3">Pedoman Pengajuan &amp; Tata Bahasa</h2>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong className="text-[#EAE8E3]">Kejelasan Konteks Cerita:</strong> Setiap entri karakter, kosmologi, maupun karya fiksi wajib memiliki latar belakang cerita yang jelas dan dapat diverifikasi.</li>
              <li><strong className="text-[#EAE8E3]">Standar Tata Bahasa &amp; Keterbacaan:</strong> Entri wajib ditulis menggunakan bahasa yang rapi, jelas, dan mudah dipahami (hindari singkatan ekstrem, tulisan alay, atau teks acak tidak bermakna).</li>
              <li><strong className="text-[#EAE8E3]">Evaluasi Naratif Murni:</strong> Penentuan skala wajib merujuk pada konsistensi cerita sistem VS-AFOCS, bukan kalkulasi fisika, rumus matematika, maupun <em>pixel scaling</em>.</li>
              <li><strong className="text-[#EAE8E3]">Kesesuaian Kategori:</strong> Pengaju wajib memilih kategori yang tepat (OC, Story, Non-Story, Fiksi Populer, atau Fiksi Parodi).</li>
            </ul>
          </section>

          <section className="py-6">
            <span className="font-mono text-[11px] text-[#EAE8E3]/50">PASAL II</span>
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mt-0.5 mb-3">Sistem Koin &amp; Mekanisme Reward</h2>
            <div className="overflow-x-auto border border-[#262626] mb-4">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#262626] bg-[#121212] font-mono text-[11px] text-[#EAE8E3]/70">
                    <th className="py-2 px-3">Kategori Aktivitas / Pengajuan</th>
                    <th className="py-2 px-3 text-right">Koin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]">
                  <tr><td className="py-2 px-3">Modal Awal Registrasi Akun Baru</td><td className="py-2 px-3 text-right font-mono text-emerald-400">+3 Koin</td></tr>
                  <tr><td className="py-2 px-3">Profil OC &amp; Fiksi Parodi</td><td className="py-2 px-3 text-right font-mono text-amber-400">-1 Koin</td></tr>
                  <tr><td className="py-2 px-3">Verse / Kosmologi OC</td><td className="py-2 px-3 text-right font-mono text-amber-400">-2 Koin</td></tr>
                  <tr><td className="py-2 px-3">Fiksi Story &amp; Non-Story</td><td className="py-2 px-3 text-right font-mono text-amber-400">-3 Koin</td></tr>
                  <tr><td className="py-2 px-3">Fiksi Populer</td><td className="py-2 px-3 text-right font-mono text-amber-400">-5 Koin</td></tr>
                  <tr><td className="py-2 px-3">Batas Maksimal Reward Kelengkapan</td><td className="py-2 px-3 text-right font-mono text-emerald-400">Maks. +6 Koin</td></tr>
                </tbody>
              </table>
            </div>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong className="text-[#EAE8E3]">Reward Kelengkapan &amp; Bukti (+1 hingga +6 Koin):</strong> Tambahan koin diberikan setelah pengajuan disetujui kurator berdasarkan tingkat kelengkapan, kerapian bahasa, dan keseriusan penyusunan.</li>
              <li><strong className="text-[#EAE8E3]">Lampiran Bukti Valid:</strong> Menyertakan bukti kutipan dialog asli (<em>canon quotes</em>), tangkapan layar cerita, atau rujukan bab meningkatkan perolehan reward secara bertahap dari +1 hingga batas maksimal +6 koin.</li>
              <li><strong className="text-[#EAE8E3]">Koin Hangus:</strong> Pengajuan yang ditolak karena melanggar Anti-NLF, terdeteksi AI mentah, melanggar aturan bahasa/SARA, atau ditulis asal-asalan akan membuat koin hangus.</li>
            </ul>
          </section>

          <section className="py-6">
            <span className="font-mono text-[11px] text-[#EAE8E3]/50">PASAL III</span>
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mt-0.5 mb-3">Kebijakan Anti-NLF (No Limits Fallacy)</h2>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong className="text-[#EAE8E3]">Larangan Klaim Absolut:</strong> Hiperbola seperti <em>&ldquo;tak terkalahkan&rdquo;</em> atau <em>&ldquo;mahakuasa&rdquo;</em> tidak otomatis menempatkan karakter di puncak hierarki tanpa bukti narasi yang sepadan.</li>
              <li><strong className="text-[#EAE8E3]">Batas Wadah Eksistensi:</strong> Kemampuan karakter hanya berlaku sejauh cakupan kosmologi dan wadah eksistensi <strong>(P)–(U²)</strong> yang terbukti dalam karyanya.</li>
            </ul>
          </section>

          <section className="py-6">
            <span className="font-mono text-[11px] text-[#EAE8E3]/50">PASAL IV</span>
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mt-0.5 mb-3">Pembatasan Penggunaan AI (Anti-AI Slop)</h2>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong className="text-[#EAE8E3]">Dilarang Membuat Lore dengan AI:</strong> Draf cerita, profil karakter, maupun kosmologi hasil salin-tempel AI otomatis ditolak dan koin hangus.</li>
              <li><strong className="text-[#EAE8E3]">Larangan Jargon Acak:</strong> Istilah filosofis/pseudosains hasil AI tanpa konteks cerita dianggap pelanggaran Anti-NLF.</li>
              <li><strong className="text-[#EAE8E3]">Izin Terbatas Penyuntingan:</strong> AI hanya boleh digunakan untuk merapikan ejaan/tata bahasa atau menerjemahkan draf asli buatan manusia.</li>
              <li><strong className="text-[#EAE8E3]">Label Wajib Ilustrasi AI:</strong> Gambar profil buatan AI wajib diberi label <em>[Ilustrasi AI]</em> dan tidak dapat dipakai sebagai bukti skala kekuatan.</li>
            </ul>
          </section>

          <section className="py-6">
            <span className="font-mono text-[11px] text-[#EAE8E3]/50">PASAL V</span>
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mt-0.5 mb-3">Etika Komunikasi Threads &amp; Larangan SARA</h2>
            <ul className="list-disc pl-4 space-y-2">
              <li><strong className="text-[#EAE8E3]">Nol Toleransi SARA &amp; Ujaran Kebencian:</strong> Dilarang keras membawa isu SARA (Suku, Agama, Ras, dan Antargolongan), rasisme, diskriminasi, maupun konten bermuatan kebencian baik di dalam profil karakter, cerita, maupun utas forum.</li>
              <li><strong className="text-[#EAE8E3]">Larangan Kata Kasar &amp; Toksisitas:</strong> Dilarang menggunakan umpatan, kata-kata kasar, pelecehan verbal, maupun ancaman terhadap sesama pengguna maupun kreator.</li>
              <li><strong className="text-[#EAE8E3]">Basis Debat Naratif:</strong> Seluruh argumen debat wajib memakai tolok ukur konsistensi cerita VS-AFOCS dan bebas dari argumen NLF.</li>
              <li><strong className="text-[#EAE8E3]">Larangan Balasan AI:</strong> Dilarang mengirim tanggapan debat atau membuat utas baru menggunakan teks hasil generasi AI.</li>
              <li><strong className="text-[#EAE8E3]">Kesesuaian Kanal:</strong> Posting utas pada kategori yang tepat (Diskusi Lore, Debat Karakter, atau Tanya Jawab Sistem).</li>
            </ul>
          </section>
        </div>

        <footer className="mt-8 pt-4 border-t border-[#262626] flex justify-between text-[11px] font-mono text-[#EAE8E3]/45">
          <span>v0.1 — VS-AFOCS Narrative System</span>
          <Link href="/" className="hover:text-white">Indeks Utama ↑</Link>
        </footer>
      </div>
    </main>
  );
}
