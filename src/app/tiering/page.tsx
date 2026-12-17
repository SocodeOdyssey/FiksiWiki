import Link from "next/link";

export default function TieringPage() {
  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10">
      <div className="w-full max-w-2xl mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/60 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Kembali ke Indeks Utama</Link>
          <span>VS-AFOCS • REVISI KE-9</span>
        </nav>

        <header className="pb-6 border-b border-[#262626]">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#EAE8E3]/45 mb-2">
            BUKU PANDUAN STANDAR &amp; REFERENSI METODOLOGI
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#EAE8E3] leading-snug">
            VS-AFOCS: Sistem Tiering Berbasis Literasi Naratif
          </h1>
          <p className="mt-2 font-mono text-xs text-[#EAE8E3]/60">
            VS-Ancient Format &amp; Original Character State • Edisi Revisi ke-9 (Naskah Final Murni Author)
          </p>
          <p className="mt-4 text-xs sm:text-sm text-[#EAE8E3]/80 leading-relaxed">
            Panduan resmi ini menetapkan standar audit bukti, kerangka tiga pilar (<strong>X → Y → Z</strong>), format notasi ringkas yang melebur kode pilar langsung ke dalam skala dampak (Angka <strong>1–8</strong>, Huruf <strong>A–J</strong>, Angka Romawi <strong>I–III</strong>, serta notasi eksklusif <strong>Tier 01</strong> untuk <strong>ZEAK</strong>), larangan total unsur matematika dan fisika sebagai dasar evaluasi, aturan celah taktis <em>Infinity Stacking</em> (<em>Anti-Auto Win</em>) beserta konsep <em>Margin Number / Margin Singularity</em> (Ø₀ s.d. Øₙ), Kamus Variabel Eksistensi, serta pedoman evaluasi entitas fiksi berdasarkan koherensi dan maksud asli literasi naratif.
          </p>
        </header>

        {/* DAFTAR ISI */}
        <section className="py-5 border-b border-[#262626]">
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#EAE8E3]/50 mb-2.5">DAFTAR ISI DOKUMEN</p>
          <ul className="space-y-1 text-xs font-mono text-[#EAE8E3]/80">
            <li><a href="#identitas" className="hover:underline">• Identitas &amp; Parameter Sistem</a></li>
            <li><a href="#bab-1" className="hover:underline">• Bab I: Aturan Dasar &amp; Audit Bukti</a></li>
            <li><a href="#bab-2" className="hover:underline">• Bab II: Filosofi Tiga Pilar (X → Y → Z)</a></li>
            <li><a href="#bab-3" className="hover:underline">• Bab III: Format Notasi Ringkas &amp; Kamus Eksistensi</a></li>
            <li><a href="#bab-4" className="hover:underline">• Bab IV: Rincian Klasifikasi Tiga Pilar Utama</a></li>
            <li><a href="#bab-5" className="hover:underline">• Bab V: Template Profil Resmi &amp; Contoh Penerapan</a></li>
            <li><a href="#lampiran" className="hover:underline">• Lampiran: Log Pembaruan &amp; Catatan Revisi ke-9</a></li>
          </ul>
        </section>

        <div className="divide-y divide-[#262626] text-xs sm:text-sm leading-relaxed text-[#EAE8E3]/85">
          {/* IDENTITAS */}
          <section id="identitas" className="py-7">
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3] mb-3">Identitas &amp; Parameter Sistem</h2>
            <div className="overflow-x-auto border border-[#262626]">
              <table className="w-full text-left border-collapse text-xs">
                <tbody className="divide-y divide-[#262626]">
                  <tr><td className="py-2 px-3 font-mono text-[#EAE8E3]/60 w-1/3">Kode Sistem</td><td className="py-2 px-3"><strong>VS-AFOCS</strong> (<em>VS-Ancient Format &amp; Original Character State</em>)</td></tr>
                  <tr><td className="py-2 px-3 font-mono text-[#EAE8E3]/60">Versi Dokumen</td><td className="py-2 px-3">Edisi Revisi ke-9 (Versi Murni Author: Larangan Total Matematika/Fisika, Pilar X Terpadu, &amp; Pilar Z <em>God / The Great</em> + <em>Tier 01 ZEAK</em>)</td></tr>
                  <tr><td className="py-2 px-3 font-mono text-[#EAE8E3]/60">Pendekatan Evaluasi</td><td className="py-2 px-3">Literasi Naratif Murni, Konteks Cerita, &amp; Metafora Asli Author</td></tr>
                  <tr><td className="py-2 px-3 font-mono text-[#EAE8E3]/60">Kamus Eksistensi</td><td className="py-2 px-3">11 Lapisan Wadah Eksistensi Baku (<code className="font-mono">(P)</code> s.d. <code className="font-mono">(U²)</code>)</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* BAB I */}
          <section id="bab-1" className="py-7 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[#EAE8E3]">Bab I: Aturan Dasar &amp; Audit Bukti</h2>

            <div>
              <h3 className="font-mono text-xs text-[#EAE8E3] font-semibold mb-2">A. Standar Karya Cerita Linier (Anime, Manga, Novel, Komik, Film, Game)</h3>
              <ol className="list-decimal pl-4 space-y-2">
                <li><strong>Konsistensi Feats (3–5 Bukti Eksplisit):</strong> Sebuah pencapaian kekuatan atau kemampuan hanya sah apabila terbukti secara eksplisit sebanyak <strong>3 hingga 5 kali</strong> di dalam cerita—bukan sekadar satu adegan kebetulan, hiperbola, atau efek sinematik semata.</li>
                <li><strong>Klausul Pengecualian (<em>One-Time Power Up</em>):</strong> Bukti yang hanya muncul 1 kali tetap dianggap sah apabila terjadi pada klimaks akhir cerita (<em>closing</em>) atau merupakan wujud/jurus spesial yang memiliki konsekuensi berat maupun batasan eksplisit dari penulis (seperti mengorbankan nyawa atau kehilangan kekuatan secara permanen).</li>
                <li><strong>Definisi Mutlak dari Author:</strong> Seluruh istilah, gelar, dan hierarki kekuatan (seperti definisi &ldquo;Tuhan&rdquo;, &ldquo;dimensi&rdquo;, atau &ldquo;terkuat&rdquo;) wajib mengikuti aturan main dan maksud asli penulisnya di dalam cerita, bukan dipaksa tunduk pada kamus, matematika, atau filsafat luar.</li>
                <li><strong>Larangan Total Matematika &amp; Fisika:</strong> Penggunaan rumus fisika tingkat lanjut, konversi energi ke <em>Joule</em> / <em>Tons of TNT</em>, pengukuran metrik kecepatan/jarak untuk menaikkan tier, serta penghitungan piksel gambar (<em>pixel scaling</em>) <strong>dilarang secara total</strong> di dalam sistem VS-AFOCS. Seluruh tier wajib ditentukan murni berdasarkan kategori dampak naratif yang tertulis atau tergambar jelas di dalam cerita.</li>
              </ol>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#EAE8E3] font-semibold mb-2">B. Klausul Khusus Fiksi Non-Story (Arsip, SCP, Analog Horror, Ilustrasi Tunggal)</h3>
              <p className="mb-2">Untuk karya non-alur seperti artikel arsip (<em>SCP Foundation</em>, <em>Backrooms</em>), <em>found footage</em>, atau ilustrasi tunggal, karakter dapat langsung di-tier tanpa syarat pengulangan 3–5 kali (<em>Zero-Feat Requirement</em>), asalkan memenuhi <strong>3 syarat mutlak</strong>:</p>
              <ol className="list-decimal pl-4 space-y-2">
                <li><strong>Klaim Langsung dari Author (Bukan Spekulasi <em>In-Universe</em>):</strong> Berasal dari catatan faktual resmi kreator, bukan rumor karakter dalam cerita, legenda lokal, ramalan kitab fiksi, atau teks sensor (<code className="font-mono">[REDACTED]</code> / <em>&ldquo;diduga mampu...&rdquo;</em>).</li>
                <li><strong>Deskripsi Jelas &amp; Terukur:</strong> Menjelaskan kemampuan secara konkret dan spesifik, bukan kalimat puitis yang terlalu kabur maknanya.</li>
                <li><strong>Deskripsi Tidak Melelahkan Mata (<em>Anti-Wall of Text</em>):</strong> Penulisan wajib ringkas, enak dibaca, dan tidak dipenuhi tumpukan paragraf panjang bertele-tele atau daftar jargon pseudo-ilmiah yang sengaja dibuat memusingkan demi mendongkrak kekuatan karakter.</li>
              </ol>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#EAE8E3] font-semibold mb-2">C. Aturan Karya Fanmade &amp; Parodi (Non-Story Komunitas / Meme)</h3>
              <ol className="list-decimal pl-4 space-y-2">
                <li><strong>Wajib Mencantumkan Kanon/Kreator:</strong> Selalu sertakan asal seri atau pembuatnya di samping nama karakter agar terpisah dari versi resmi atau tokoh dunia nyata.</li>
                <li><strong>Terpublikasi secara Utuh:</strong> Karakter <em>fanmade</em> atau parodi harus berupa karya atau artikel komunitas yang jelas, bukan karangan mendadak di kolom komentar debat.</li>
              </ol>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#EAE8E3] font-semibold mb-2">D. Klausul <em>Inconclusive</em> (Hasil Tidak Dapat Ditentukan)</h3>
              <p className="mb-2">Apabila dua karakter memiliki Tier, kategori naratif, dan deskripsi pelengkap yang setara—serta tidak ada <em>feat</em> tambahan yang membedakan—maka hasil perbandingan wajib dinyatakan sebagai <strong><em>Inconclusive</em></strong> (seri/tidak dapat ditentukan). Dilarang mengarang pemenang berdasarkan asumsi, preferensi pribadi, atau klaim <em>&ldquo;verse lebih kuat&rdquo;</em>. Pembedaan hanya boleh dilakukan apabila ada:</p>
              <ol className="list-decimal pl-4 space-y-2">
                <li>Label <code className="font-mono font-bold">o</code> yang memberi keunggulan situasional atau kelemahan spesifik (tetap bukan kemenangan otomatis).</li>
                <li>Perbedaan deskripsi pelengkap yang secara naratif menunjukkan dampak lebih besar (tetap bukan dasar kenaikan tier).</li>
                <li>Konteks pertarungan (kecepatan naratif, ketahanan spesifik, daya angkat, strategi, lingkungan, serta celah taktis pada tumpukan ketakterhinggaan) yang dianalisis terpisah dari tiering.</li>
npm install react-markdown remark-gfm && mkdir -p src/app/tiering && cat << 'EOF' > src/app/tiering/page.tsx
import fs from "fs";
import path from "path";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function TieringPage() {
  const mdPath = path.join(process.cwd(), "src/app/tiering/tiering.md");
  const content = fs.readFileSync(mdPath, "utf8");

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10">
      <div className="w-full max-w-2xl mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/60 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Kembali ke Indeks Utama</Link>
          <span>VS-AFOCS • REVISI KE-9</span>
        </nav>

        <article className="prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed prose-headings:font-serif prose-headings:text-[#EAE8E3] prose-h1:text-2xl sm:prose-h1:text-3xl prose-h2:text-xl prose-h2:border-b prose-h2:border-[#262626] prose-h2:pb-2 prose-h2:mt-8 prose-table:text-xs prose-th:bg-[#121212] prose-th:p-2 prose-td:p-2 prose-td:border-[#262626] prose-th:border-[#262626] prose-blockquote:border-l-[#404040] prose-blockquote:text-[#EAE8E3]/75 prose-code:text-[#EAE8E3] prose-code:bg-[#141414] prose-code:px-1">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </article>

        <footer className="mt-10 pt-4 border-t border-[#262626] flex justify-between text-[11px] font-mono text-[#EAE8E3]/45">
          <span>VS-AFOCS Edisi Revisi ke-9 • Murni Author</span>
          <Link href="/" className="hover:text-white">Indeks Utama ↑</Link>
        </footer>
      </div>
    </main>
  );
}
