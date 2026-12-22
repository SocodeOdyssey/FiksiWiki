This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# FiksiWiki (FvsW) — Archival Character & Cosmology Database

> 🌐 [Read in English](./README.en.md) | 📜 [VS-AFOCS Charter (EN)](./VS-AFOCS_CHARTER.en.md) | 📘 [Full Guide (EN)](./VS-AFOCS_GUIDE.en.md)

**FiksiWiki** adalah platform ensiklopedia dan pengarsipan karakter, kosmologi (*verse*), serta komunitas diskusi/debat berbasis sistem literasi naratif murni (**VS-AFOCS Narrative System**).

- **Pendiri / Founder:** XoxaMetraclov
- **Repositori:** `SocodeOdyssey/FiksiWiki`
- **Status Proyek:** Tahap Pembangunan Frontend & Integrasi API

---

## 1. Tech Stack & Infrastruktur Terpasang

Seluruh fondasi backend, database, dan otak AI moderator sudah terkonfigurasi dan siap disambungkan ke antarmuka (*Frontend*):

1. **Framework & Styling:** Next.js (App Router), TypeScript, Tailwind CSS.
2. **Database & Storage (Supabase):**
   - **Tabel Utama:** `users`, `verses`, `characters`, `system_settings` (serta rencana penambahan tabel `threads` & `thread_comments` untuk fitur Forum).
   - **Storage Bucket:** `fiksiwiki-assets` (publik) untuk menyimpan bukti visual karakter/verse dan lampiran file cerita (`.txt`).
3. **AI Moderator & Filter (Groq API):**
   - **Model:** `llama-3.3-70b-versatile`
   - **Endpoint:** `src/app/api/audit/route.ts`
   - **Fungsi:** Penyaringan satuan terlarang (Regex anti-matematika/fisika) dan System Prompt audit kepatuhan terhadap aturan VS-AFOCS.
4. **Deployment & Hosting:** Vercel (terhubung ke cabang `main` GitHub, siap *deploy* setelah UI selesai).

---

## 2. Buku Panduan Sistem: VS-AFOCS (Edisi Revisi ke-9)

Seluruh konten profil karakter, kosmologi, dan perdebatan di FiksiWiki **wajib** tunduk pada kerangka **VS-AFOCS**:

- **Larangan Total Matematika, Fisika & Metrik:** Dilarang keras menggunakan satuan ukur dunia nyata maupun fiktif berbasis hitung-hitungan (Joule, Ton, Mach, Kecepatan Cahaya/c, Dimensi Spasial 4D/5D/11D matematis, Kardinalitas himpunan matematika, dll.). Semua skala **wajib** dijabarkan melalui **literasi naratif murni** dan konteks cerita.
- **Kerangka 3 Pilar (`X → Y → Z`):**
  - `X` = Aksi / Sumber / Kemampuan yang dilakukan.
  - `Y` = Proses / Mekanisme / Dampak naratif yang terjadi.
  - `Z` = Hasil / Konsekuensi / Skala cakupan akhir.
- **Notasi Ringkas:** `Pilar = Skala`
- **Telemetri Objek:**
  - `DFNS` (Defense / Ketahanan eksistensial & naratif)
  - `DMG` (Damage / Daya rusak & jangkauan dampak)
  - `S` (Speed / Kecepatan reaksi, gerak, dan eksekusi naratif)
- **11 Wadah Eksistensi `(P)–(U²)`:** Tingkatan hierarki skala eksistensi dan kosmologi murni dari tingkat dasar `(P)` hingga puncak absolut `(U²)`.
- **Doktrin Anti-NLF & Anti-Auto Win:**
  - **Anti-NLF (No Limits Fallacy):** Kemampuan tidak boleh diklaim "tak terbatas/kebal segalanya" tanpa bukti lingkup naratif yang jelas.
  - **Anti-Auto Win:** Tidak ada kemampuan instan (*instant kill*, manipulasi plot absolut, atau *hax* mutlak) yang otomatis menang melawan entitas dengan tingkat Wadah Eksistensi atau ketahanan naratif yang setara/lebih tinggi.

---

## 3. Arsitektur Peran, Koin & Alur Moderasi

### Hak Akses Pengguna
1. **Guest (Tanpa Login):** Bebas membaca seluruh profil karakter, katalog *verse*, bukti visual, file cerita `.txt`, panduan VS-AFOCS, forum diskusi/debat, dan *Tracker* antrean publik.
2. **Kreator (Login Email / Google via Supabase Auth):**
   - Mendapat jatah **3 Koin / hari**.
   - Terkena *cooldown* pengiriman final selama **5 jam**.
   - Akses penuh ke **Creator Studio** (penyimpanan draf tak terbatas + fitur **AI Pre-Check gratis**).
3. **Admin Utama (XoxaMetraclov):**
   - Pemegang hak eksklusif untuk menetapkan **Tier** dan **Wadah Eksistensi `(P)–(U²)`**.
   - Mengatur buka/tutup kuota antrean global (**maksimal 40 slot**).
   - Mengetok palu kesimpulan pada *thread* Debat Resmi.

### Alur Pengajuan Karakter & Verse
`Buat Draft` → `AI Pre-Check (Gratis)` → `Kirim Final (Potong 1 Koin + Cooldown 5 Jam)` → `Filter Regex Lokal + Audit AI Moderator (Groq)` → `Masuk Antrean Admin (Maks. 40 Slot)` → `Admin Cek & Ketok Palu Tier` → `Tayang di Katalog Publik`

### Aturan Koin Revisi & Pengajuan Verse
- **Revisi Minor / Perbaikan Typo (Gratis):** Mengubah gambar profil, tata bahasa, atau deskripsi visual tanpa mengubah *Feats*, telemetri (`DFNS/DMG/S`), maupun pengajuan kenaikan Tier tidak memotong koin dan tidak masuk antrean Admin.
- **Update Major / Revisi Tier (Potong 1 Koin + Masuk Antrean):** Menambah *feat* baru, mengubah telemetri, atau mengajukan tinjauan ulang Tier memotong 1 Koin dan masuk kembali ke antrean Audit AI & Admin.
- **Pengajuan Ditolak (Koin Hangus):** Jika pengajuan ditolak karena melanggar aturan VS-AFOCS (misalnya menyelipkan metrik fisika), koin tetap terpotong.
- **Pengajuan Verse Baru (Potong 1 Koin):** Kosmologi *verse* diaudit terpisah melalui alur yang sama sebelum dapat ditautkan ke profil karakter.

---

## 4. Cakupan Konten & Fitur Komunitas

### 5 Kategori Katalog Karakter (Filter Tab dalam 1 Halaman)
1. **OC (Original Character):** Karakter orisinal buatan kreator.
2. **Fiksi Story:** Karakter dari karya cerita bersambung/novel/cerpen resmi.
3. **Fiksi Non-Story:** Karakter yang dibangun khusus sebagai konsep profil/kosmologi tanpa alur cerita panjang.
4. **Fiksi Populer:** Arsip profil karakter dari media populer yang diadaptasi ke sistem VS-AFOCS.
5. **Fiksi Parodi:** Karakter bertema komedi, satir, atau parodi (dipisahkan secara visual melalui *badge* agar tidak tercampur dengan arsip serius).

### Forum Komunitas (Threads Diskusi & Debat)
- Terbagi menjadi 2 label utama: **`[Diskusi]`** (pembahasan *lore*, kosmologi, atau sistem VS-AFOCS) dan **`[Debat]`** (*matchup* komparasi antar profil karakter).
- Kolom komentar dan pembuatan *thread* debat terhubung dengan **Filter Regex anti-metrik** untuk menjaga seluruh perdebatan tetap berbasis literasi naratif murni.

---

## 5. Panduan Desain UI / UX (Identitas Visual)

- **Estetika Utama:** Minimalis arsip/ensiklopedia digital (*dark mode* latar belakang `#0A0A0A`, garis pemisah tipis `#262626`, tipografi tajam, *mobile-first* ramah navigasi jempol). Hindari tampilan kartu aplikasi SaaS/AI yang berlebihan.
- **Logo & Header (`FvsW`):**
  - Teks tanpa kotak pembungkus dan tanpa spasi rapat di tengah atas:
    - **`F`** (Merah tajam `#DC2626`, tebal besar)
    - **`vs`** (Putih `#FFFFFF` dengan *outline* hitam tajam `#000000`, huruf kecil *italic* rapat di tengah)
    - **`W`** (Biru tajam `#2563EB`, tebal besar)
  - **Ketukan Rahasia (Easter Egg):** Mengetuk/mengklik logo `FvsW` sebanyak **5 kali berturut-turut** mengubah bahasa seluruh antarmuka antara **Bahasa Indonesia (default)** dan **Bahasa Inggris**.
- **Struktur Halaman Utama (`src/app/page.tsx`):**
  1. Logo `FvsW` (pemicu 5x tap terjemahan).
  2. Deskripsi singkat FiksiWiki & kredit pendiri (`Didirikan oleh XoxaMetraclov`).
  3. 5 Tombol Persegi Panjang Horizontal bernomor indeks (`01`–`05`):
     - `01` **Character** (Katalog 5 kategori)
     - `02` **Cosmology** (Arsip Verse & 11 Wadah Eksistensi)
     - `03` **Tiering System** (Buku Panduan VS-AFOCS Edisi Revisi ke-9)
     - `04` **Forum** (Threads Diskusi & Debat)
     - `05` **Aturan / Rules** (Pedoman Koin, Pengajuan & Anti-NLF)
  4. Baris Status Antrean Publik (contoh: `Antrean: Buka (12/40)`), tautan `Creator Studio / Login`, dan *footer* `© 2026 FiksiWiki`.

---

## 6. Roadmap Pengembangan Selanjutnya

1. **Halaman Utama (`src/app/page.tsx`):** Implementasi *Main Menu* minimalis + *easter egg* 5-tap bahasa Inggris.
2. **Halaman Panduan (`src/app/tiering/page.tsx` & `src/app/rules/page.tsx`):** Dokumentasi statis interaktif VS-AFOCS Edisi Revisi ke-9 & Aturan Koin.
3. **Katalog Publik (`src/app/characters/page.tsx` & `src/app/cosmology/page.tsx`):** Integrasi query Supabase + filter tab 5 kategori.
4. **Auth & Creator Studio (`src/app/studio/page.tsx`):** Login Supabase, draf karakter/verse, tombol **AI Pre-Check** (memanggil `/api/audit`), dan *submit* final.
5. **Admin Dashboard (`src/app/admin/page.tsx`):** Moderasi antrean 40 slot & penetapan Tier/Wadah Eksistensi.
6. **Forum Threads (`src/app/forum/page.tsx`):** Pembuatan *thread* Diskusi & Debat berfilter Regex.

# BUKU PANDUAN STANDAR & REFERENSI METODOLOGI VS-AFOCS
**VS-Ancient Format & Original Character State — Sistem Tiering Berbasis Literasi Naratif**
*Edisi Revisi ke-9 • Naskah Final Murni Author*

Panduan resmi ini menetapkan standar audit bukti, kerangka tiga pilar (**X → Y → Z**), format notasi ringkas yang melebur kode pilar langsung ke dalam skala dampak (Angka **1–8**, Huruf **A–J**, Angka Romawi **I–III**, serta notasi eksklusif **Tier 01** untuk **ZEAK**), larangan total unsur matematika dan fisika sebagai dasar evaluasi, format telemetri naratif ringkas (**`DFNS`**, **`DMG`**, **`S`**), standar audit *Powers & Abilities* (*Hax*, *Anti-NLF*, & Resistensi), aturan celah taktis *Infinity Stacking* (*Anti-Auto Win*) beserta konsep *Margin Number / Margin Singularity* ($\emptyset_0$ s.d. $\emptyset_n$), Kamus Variabel Eksistensi, serta Format Standar Pengajuan Karakter dan Verse.

---

## Daftar Isi

- [Identitas & Parameter Sistem](#identitas--parameter-sistem)
- [Bab I: Aturan Dasar & Audit Bukti](#bab-i-aturan-dasar--audit-bukti)
- [Bab II: Filosofi Tiga Pilar (X → Y → Z)](#bab-ii-filosofi-tiga-pilar-x--y--z)
- [Bab III: Format Notasi Ringkas, Telemetri Objek & Kamus Eksistensi](#bab-iii-format-notasi-ringkas-telemetri-objek--kamus-eksistensi)
- [Bab IV: Rincian Klasifikasi Tiga Pilar Utama](#bab-iv-rincian-klasifikasi-tiga-pilar-utama)
- [Bab V: Standar Powers & Abilities (Hax, Anti-NLF & Resistensi)](#bab-v-standar-powers--abilities-hax-anti-nlf--resistensi)
- [Bab VI: Format Standar Pengajuan Karakter & Verse](#bab-vi-format-standar-pengajuan-karakter--verse)
- [Bab VII: Contoh Penerapan Resmi](#bab-vii-contoh-penerapan-resmi)
- [Lampiran: Log Pembaruan & Catatan Revisi ke-9](#lampiran-log-pembaruan--catatan-revisi-ke-9)

---

## Identitas & Parameter Sistem

| Parameter | Keterangan |
| :--- | :--- |
| **Kode Sistem** | **VS-AFOCS** (*VS-Ancient Format & Original Character State*) |
| **Versi Dokumen** | Edisi Revisi ke-9 (Versi Final Murni Author: Larangan Total Matematika/Fisika, Telemetri `DFNS`/`DMG`/`S` Berbasis Objek, Pilar X Terpadu, Pilar Z *God / The Great* + *Tier 01 ZEAK*, Standar *Hax*, & Format Standar Pengajuan Tunggal) |
| **Pendekatan Evaluasi** | Literasi Naratif Murni, Konteks Cerita, & Metafora Asli Author |
| **Kamus Eksistensi** | 11 Lapisan Wadah Eksistensi Baku (`(P)` s.d. `(U²)`) |

---

## Bab I: Aturan Dasar & Audit Bukti

### A. Standar Karya Cerita Linier (Anime, Manga, Novel, Komik, Film, Game)
1. **Konsistensi Feats (3–5 Bukti Eksplisit):** Sebuah pencapaian kekuatan atau kemampuan hanya sah apabila terbukti secara eksplisit sebanyak **3 hingga 5 kali** di dalam cerita—bukan sekadar satu adegan kebetulan, hiperbola, atau efek sinematik semata.
2. **Klausul Pengecualian (*One-Time Power Up*):** Bukti yang hanya muncul 1 kali tetap dianggap sah apabila terjadi pada klimaks akhir cerita (*closing*) atau merupakan wujud/jurus spesial yang memiliki konsekuensi berat maupun batasan eksplisit dari penulis (seperti mengorbankan nyawa atau kehilangan kekuatan secara permanen).
3. **Definisi Mutlak dari Author:** Seluruh istilah, gelar, dan hierarki kekuatan (seperti definisi "Tuhan", "dimensi", atau "terkuat") wajib mengikuti aturan main dan maksud asli penulisnya di dalam cerita, bukan dipaksa tunduk pada kamus, matematika, atau filsafat luar.
4. **Larangan Total Matematika & Fisika:** Penggunaan rumus fisika tingkat lanjut, konversi energi ke *Joule* / *Tons of TNT*, pengukuran metrik kecepatan/jarak (`km`, `km/jam`, `Mach`) untuk menaikkan tier, serta penghitungan piksel gambar (*pixel scaling*) **dilarang secara total** di dalam sistem VS-AFOCS. Seluruh tier wajib ditentukan murni berdasarkan kategori dampak naratif yang tertulis atau tergambar jelas di dalam cerita.

### B. Klausul Khusus Fiksi Non-Story (Arsip, SCP, Analog Horror, Ilustrasi Tunggal)
Untuk karya non-alur seperti artikel arsip (*SCP Foundation*, *Backrooms*), *found footage*, atau ilustrasi tunggal, karakter dapat langsung di-tier tanpa syarat pengulangan 3–5 kali (*Zero-Feat Requirement*), asalkan memenuhi **3 syarat mutlak**:
1. **Klaim Langsung dari Author (Bukan Spekulasi *In-Universe*):** Berasal dari catatan faktual resmi kreator, bukan rumor karakter dalam cerita, legenda lokal, ramalan kitab fiksi, atau teks sensor (`[REDACTED]` / *"diduga mampu..."*).
2. **Deskripsi Jelas & Terukur:** Menjelaskan kemampuan secara konkret dan spesifik, bukan kalimat puitis yang terlalu kabur maknanya.
3. **Deskripsi Tidak Melelahkan Mata (*Anti-Wall of Text*):** Penulisan wajib ringkas, enak dibaca, dan tidak dipenuhi tumpukan paragraf panjang bertele-tele atau daftar jargon pseudo-ilmiah yang sengaja dibuat memusingkan demi mendongkrak kekuatan karakter.

### C. Aturan Karya Fanmade & Parodi (Non-Story Komunitas / Meme)
1. **Wajib Mencantumkan Kanon/Kreator:** Selalu sertakan asal seri atau pembuatnya di samping nama karakter agar terpisah dari versi resmi atau tokoh dunia nyata.
2. **Terpublikasi secara Utuh:** Karakter *fanmade* atau parodi harus berupa karya atau artikel komunitas yang jelas, bukan karangan mendadak di kolom komentar debat.

### D. Klausul *Inconclusive* (Hasil Tidak Dapat Ditentukan)
Apabila dua karakter memiliki Tier, kategori naratif, dan deskripsi pelengkap yang setara—serta tidak ada *feat* tambahan yang membedakan—maka hasil perbandingan wajib dinyatakan sebagai ***Inconclusive*** (seri/tidak dapat ditentukan). Dilarang mengarang pemenang berdasarkan asumsi, preferensi pribadi, atau klaim *"verse lebih kuat"*. Pembedaan hanya boleh dilakukan apabila ada:
1. Label **`o`** yang memberi keunggulan situasional atau kelemahan spesifik (tetap bukan kemenangan otomatis).
2. Perbedaan telemetri objek pelengkap (`DFNS`, `DMG`, `S`) yang secara naratif menunjukkan dampak lebih besar (tetap bukan dasar kenaikan tier).
3. Konteks pertarungan (kecepatan reaksi, ketahanan spesifik, jangkauan, strategi, perlengkapan, kelemahan *in-character*, serta celah taktis pada tumpukan ketakterhinggaan) yang dianalisis terpisah dari tiering.

> **Prinsip Dasar Evaluasi:** Lebih jujur mengakui ketidakpastian (*Inconclusive*) daripada memaksakan pemenang lewat asumsi.

---

## Bab II: Filosofi Tiga Pilar (X → Y → Z)

1. **Evolusi Esensi Kekuatan:** Kekuatan diklasifikasikan berdasarkan pergeseran sifat dasarnya: dimulai dari skala dunia fisik, senjata, bela diri, mutasi, teknologi, sihir, hingga kutukan supranatural (**Pilar X**), berlanjut menuju entitas kosmik, dimensi, dan ketakterhinggaan berbasis narasi (**Pilar Y**), hingga puncaknya pada ranah ketuhanan agung dan **ZEAK** (**Pilar Z**).
2. **Alur Jalur Low & High pada Pilar X:** Pada Pilar X, kekuatan pertarungan jarak dekat (**Jalur Low**) berkembang melalui fisik dasar, senjata, bela diri, serum super, dan mutasi biologis yang berhenti secara alami di batas fisik tertinggi (**Tier 7**). Sementara itu, kekuatan jarak jauh, manipulasi, teknologi, dan non-materi (**Jalur High**) berkembang hingga sihir dan ilmu kutukan pada **Tier 8**.
3. **Pemisahan Mutlak Tier dan Wadah Eksistensi:** Tingkatan kekuatan (*Tier*) murni mengukur kapasitas dampak dan kemampuan aktif karakter, sedangkan wujud keberadaan (*Eksistensi*) dicatat secara terpisah di dalam tanda kurung. Makhluk berdimensi atau beralam gaib tinggi tidak otomatis mendapat tier destruktif tinggi tanpa bukti dampak nyata.
4. **Penghapusan Matematika & Alur 3 Fase Pilar Y:** Seluruh unsur matematika VSBW (seperti hierarki *aleph* dan *large cardinals*) dihapus total dari Pilar Y dan digantikan alur perkembangan naratif murni: **Entitas Kosmik → Entitas Dimensi → Entitas Ketakterhinggaan**. Seluruh konsep ketakterhinggaan dikunci maksimal pada puncak Pilar Y (**Tier J** melalui *Margin Singularity* $\emptyset_n$) dan tidak pernah dapat menembus Pilar Z.
5. **Pendekatan Metafora Asli Author pada Pilar Z:** Puncak hierarki (**Pilar Z**) dinilai melalui kejelasan otoritas ketuhanan serta **metafora asli author** yang koheren, terstruktur, dan bermakna dalam di dalam narasi—bukan sekadar hiperbola kosong atau klaim asal menang.
6. **Orisinalitas Mutlak:** Bebas sepenuhnya dari terminologi maupun struktur kaku milik wiki konvensional lainnya.

---

## Bab III: Format Notasi Ringkas, Telemetri Objek & Kamus Eksistensi

### A. Format Notasi Ringkas (`Pilar = Skala`)

```text
Tier [Skala Dampak (Pilar Implisit)] [Tipe] [o] [Low/High (Opsional)] (Wadah)
```

* **Alur Pembacaan:** Skala Dampak (otomatis mewakili Pilar) → Pangkat Tipe (opsional) → Label Kompleks (opsional) → Tipe Serangan (khusus spesialis) → Wadah Eksistensi.
* **Aturan Peleburan Kode Pilar (`Pilar = Skala`):**
  * **Angka (`1–8`):** Otomatis berarti **Pilar X** *(contoh: `Tier 6o High (U)` atau `Tier 7 Low (U)`)*.
  * **Huruf (`A–J`):** Otomatis berarti **Pilar Y** *(contoh: `Tier Eo (M²)` atau `Tier Jo (M²)`)*.
  * **Angka Romawi (`I–III`):** Otomatis berarti **Pilar Z — Kategori God / The Great** *(contoh: `Tier I High (P²)` atau `Tier III (U²)`)*.
  * **Notasi Eksklusif (`01`):** Otomatis berarti **Pilar Z — Kategori ZEAK (Zenith Peak)** *(contoh: `Tier 01 (U²)`)*.
* **Aturan Pangkat Tipe Implisit (`²` / `³` Opsional pada Pilar X):**
  * **Tanpa Pangkat (`Tier n`):** Tipe 1 (Tingkat Dasar).
  * **Pangkat Dua (`Tier n²`):** Tipe 2 (Tingkat Lanjut / Menengah).
  * **Pangkat Tiga (`Tier n³`):** Tipe 3 (Tingkat Puncak / Grandmaster).
  * *Catatan:* Pangkat di luar kurung milik **Skala Dampak**, sedangkan pangkat di dalam kurung milik **Wadah Eksistensi**.
* **Label Kompleks (`o` — Opsional):** Ditulis langsung setelah skala/pangkat *(contoh: `Tier 3³o`, `Tier 6o`, `Tier Jo`)* apabila karakter memiliki kemampuan bersyarat, adaptif, berlapis, kelemahan *glass cannon*, bergantung pada perlengkapan khusus, atau sifat misterius yang tidak linear.
* **Aturan Tipe Serangan (`Low` / `High` / Tanpa Label):**
  * **`Low` (Spesialis Jarak Dekat):** Wajib dicantumkan jika karakter hanya unggul dalam pertarungan jarak dekat, fisik murni, senjata jarak dekat, bela diri, serum super, atau mutasi biologis.
  * **`High` (Spesialis Jarak Jauh / Non-Fisik):** Wajib dicantumkan jika karakter hanya unggul dalam pertarungan jarak jauh, psikologis, rekayasa sains/AI, persenjataan laser, sihir, ilmu kutukan, atau otoritas kosmik/metafisik.
  * **Tanpa Label `Low`/`High` (Hibrida / *All-Rounder*):** Karakter yang menguasai pertarungan jarak dekat maupun jarak jauh secara seimbang pada skala yang sama tidak perlu diberi label `Low` maupun `High`.

---

### B. Telemetri Naratif Berbasis Objek (`DFNS`, `DMG`, `S`)
Untuk menjaga larangan penggunaan angka metrik/fisika sekaligus mencegah penulisan yang bertele-tele, ketahanan, daya hancur, dan kecepatan karakter ditulis langsung menggunakan perbandingan objek nyata atau fenomena naratif:

1. **`DFNS` (*Defense* — Ketahanan):** Jenis serangan terkuat yang mampu ditahan tubuh atau perisai karakter tanpa luka fatal *(contoh: `Manusia Normal (Glass Cannon)`, `Kebal Peluru`, `Ledakan Kota`, `Inti Bintang`, `Absolut / Tidak Tersentuh`)*.
2. **`DMG` (*Damage* — Daya Hancur / Dampak):** Objek atau struktur tertinggi yang terbukti hancur atau terpengaruh secara eksplisit *(contoh: `Tembok Beton`, `Gedung Bertingkat`, `1 Pulau`, `Planet`, `Multiverse`, `Otoritas Realitas`)*.
3. **`S` (*Speed* — Kecepatan & Kelincahan):** Perbandingan fenomena alam atau objek kecepatan gerak dan refleks reaksi karakter *(contoh: `Atlet Manusia`, `Jet Tempur`, `Petir Alami`, `Lintas Cahaya (FTL)`, `Tidak Terikat Ruang & Waktu`)*.

---

### C. Kamus Variabel Eksistensi (11 Lapisan Baku)

| Kode | Nama Eksistensi | Definisi & Cakupan Wadah |
| :---: | :--- | :--- |
| **`(P)`** | **Planet / Local Pocket** | Eksistensi fisik yang terbatas pada satu planet, wilayah tertutup, atau dimensi saku lokal (*pocket dimension*) berskala terbatas. |
| **`(A)`** | **Astral Dasar** | Wadah non-fisik atau alam gaib tingkat lokal yang menyelimuti maupun berdampingan dengan satu planet (alam arwah, kutukan terikat lokasi, alam mimpi lokal). |
| **`(S)`** | **Solar System** | Eksistensi kosmik awal yang mencakup atau menyatu dengan satu sistem bintang/tata surya penuh beserta ruang di sekitarnya. |
| **`(G)`** | **Galactic / Supercluster** | Eksistensi berskala satu galaksi utuh, gugus galaksi (*cluster/supercluster*), hingga struktur filamen kosmik raksasa sebelum mencapai batas satu semesta penuh. |
| **`(U)`** | **Universe** | Eksistensi standar di dalam satu kontinum ruang-waktu alam semesta fisik utuh. |
| **`(A²)`** | **Astral Lanjut** | Dimensi spiritual, akhirat, atau metafisik tingkat semesta (alam baka kosmik, surga/neraka skala universal, atau alam jiwa di atas satu semesta fisik). |
| **`(M)`** | **Multiverse** | Eksistensi yang mencakup atau melintasi banyak alam semesta paralel beserta garis waktu (*timeline*) di dalamnya. |
| **`(A³)`** | **Astral Puncak** | Ranah spiritual/konseptual tingkat tinggi yang menaungi seluruh alam gaib, kesadaran kolektif, atau jiwa di atas struktur multiversal. |
| **`(M²)`** | **Metaverse** | Wadah tertinggi ranah kosmik, dimensi tinggi, hukum alam, dan struktur ketakterhinggaan naratif (puncak Pilar Y). |
| **`(P²)`** | **Pataverse** | Wilayah metafisika dan konseptual (gerbang Pilar Z), tempat hukum realitas tunduk pada otoritas ketuhanan dan metafora naratif. |
| **`(U²)`** | **Ultraverse** | Puncak wadah eksistensi absolut yang menaungi seluruh hierarki fisik, astral, dimensional, maupun naratif di bawahnya dalam satu totalitas (puncak Pilar Z). |

### D. Kamus Mekanik Naratif Khusus (Pangkat Tipe Pilar X)
1. **Seni Bela Diri — Jalur Low (`Tier 3`):**
   * `Tier 3` (Tipe 1): Bela Diri Dasar / atlet tarung.
   * `Tier 3²` (Tipe 2): Bela Diri Lanjut / master senjata jarak dekat.
   * `Tier 3³` (Tipe 3): Grandmaster Bela Diri — puncak teknik bertarung manusia tanpa kekuatan super.
2. **Persenjataan Laser & Energi Terfokus — Jalur High (`Tier 5`):**
   * `Tier 5` (Tipe 1): Laser Presisi / Taktis.
   * `Tier 5²` (Tipe 2): Meriam Energi / Artileri Orbital penghancur distrik hingga kota.
   * `Tier 5³` (Tipe 3): *Superweapon* Kosmik penghancur bulan hingga planet.
3. **Ilmu Sihir & Fisik Bercampur Sihir (`Tier 6`):**
   * `Tier 6` (Tipe 1): Sihir Dasar / elemental sederhana atau serangan fisik ringan berlapis sihir.
   * `Tier 6²` (Tipe 2): Sihir Menengah / manipulasi area luas dan penguatan fisik magis skala besar.
   * `Tier 6³` (Tipe 3): Sihir Agung / sihir penghancur kota, pulau, hingga hukum alam lokal (mencakup pengguna fisik bercampur sihir tingkat puncak).
4. **Ilmu Kutukan — Jalur High (`Tier 8`):**
   * `Tier 8` (Tipe 1): Kutukan Jarak Jauh / santet, boneka voodoo, rajah.
   * `Tier 8²` (Tipe 2): Kutukan Spiritual / pemanggilan & teror roh, jin, iblis.
   * `Tier 8³` (Tipe 3): Kutukan Metafisik & Manifestasi Energi Gelap / segel hukum alam lokal.

---

## Bab IV: Rincian Klasifikasi Tiga Pilar Utama

### Pilar I: `Tier 1 – Tier 8` (Pilar X — Skala Terukur, Evolusi Fisik, Teknologi & Supranatural)
Pilar X (notasi Angka **1–8**) mencakup entitas yang terikat pada dunia fisik hingga ranah mistis/supranatural lokal. Jalur Low berhenti secara alami pada batas evolusi biologis tertinggi di **Tier 7**, sementara Jalur High memuncak pada ranah kutukan supranatural di **Tier 8**. Karakter yang menguasai fisik bercampur sihir secara seimbang pada skala yang sama diklasifikasikan pada **Tier 6** tanpa label `Low`/`High`.

| Tingkatan | Jalur Low (Fisik, Senjata & Evolusi Jarak Dekat) | Jalur High (Ilmu, Teknologi, Laser, Sihir & Kutukan) |
| :---: | :--- | :--- |
| **Tier 1** | **Fisik Dasar:** Makhluk fana standar / manusia normal tanpa latihan khusus. | **Ilmu Pengetahuan Umum:** Intelektualitas dasar & strategi standar. |
| **Tier 2** | **Pengguna Senjata Jarak Dekat:** Manusia terlatih yang mengandalkan senjata (pedang, tombak, perisai, alat tumpul). | **Ilmu Psikologis:** Analisis perilaku mendalam & pembacaan pikiran/emosi target. |
| **Tier 3** | **Seni Bela Diri:**<br>• `Tier 3`: Bela Diri Dasar (Tipe 1).<br>• `Tier 3²`: Bela Diri Lanjut (Tipe 2).<br>• `Tier 3³`: Grandmaster Bela Diri (Tipe 3). | **Manipulasi & Rekayasa Sosial:** Pengendalian opini massa, hipnosis non-magis, dan taktik licik tingkat tinggi. |
| **Tier 4** | **Peningkatan Serum Super:** Tubuh modifikasi kimiawi/biologis (atau sibernetika awal) dengan kekuatan fisik melampaui batas manusia normal. | **Ilmu Engineering:** Rekayasa teknologi tingkat lanjut, penciptaan AI cerdas, dan robot tempur fisik. |
| **Tier 5** | **Mutasi Tahap Awal:** Perubahan genetik/biologis permanen dengan daya hancur fisik skala bangunan hingga lingkungan. | **Persenjataan Laser & Energi Terfokus:**<br>• `Tier 5`: Laser Presisi/Taktis (Tipe 1).<br>• `Tier 5²`: Meriam Energi/Artileri Orbital (Tipe 2).<br>• `Tier 5³`: *Superweapon* Laser Pemusnah Planet (Tipe 3). |
| **Tier 6** | **Mutasi Lanjut / Raksasa (*Kaiju*):** Wujud monster raksasa dengan daya hancur fisik skala distrik hingga gunung. *(Catatan: Karakter dengan fisik bercampur sihir seimbang masuk di Tier 6 tanpa label Low/High)*. | **Ilmu Sihir (Mencakup Fisik Bercampur Sihir):**<br>• `Tier 6`: Sihir Dasar (Tipe 1).<br>• `Tier 6²`: Sihir Menengah (Tipe 2).<br>• `Tier 6³`: Sihir Agung (Tipe 3). |
| **Tier 7** | **Puncak Evolusi Mutasi:** Batas tertinggi makhluk biologis murni (kebal terhadap seluruh persenjataan konvensional modern). | **Ilmu Raja Iblis / Otoritas Magis Tinggi:** Sihir penghancur skala pulau/benua dan otoritas pengendalian elemen maupun energi kosmik dasar. |
| **Tier 8** | *(Tidak tersedia — Batas evolusi fisik murni telah terlampaui secara organik pada Tier 7).* | **Ilmu Kutukan (Puncak Jalur High):**<br>• `Tier 8`: Kutukan jarak jauh / santet (Tipe 1).<br>• `Tier 8²`: Kutukan spiritual / teror roh & iblis (Tipe 2).<br>• `Tier 8³`: Kutukan metafisik, telekinesis & energi gelap (Tipe 3). |

---

### Pilar II: `Tier A – Tier J` (Pilar Y — Alur 3 Fase Naratif & Margin Number)
Pilar Y (notasi Huruf **A–J**) adalah wilayah untuk entitas yang melampaui skala bintang/planet menuju struktur kosmik masif, lapisan dimensi, hingga konsep ketakterhinggaan naratif. Seluruh unsur matematika VSBW dihapus total dan digantikan alur 3 fase naratif murni serta sistem **Margin Number** ($\emptyset_0$ s.d. $\emptyset_n$), dibatasi mutlak pada **10 tingkatan** dan berhenti pada wadah **`(M²)`**.

| Tingkatan | Fase & Cakupan Skala | Deskripsi Naratif |
| :---: | :--- | :--- |
| **Tier A** | **Fase I: Entitas Kosmik**<br>*(Galaksi – Supercluster)* | Mampu menghancurkan atau memanipulasi struktur galaksi penuh, gugus galaksi, hingga filamen *supercluster* raksasa (selaras dengan wadah `(G)`). |
| **Tier B** | **Fase I: Entitas Kosmik**<br>*(Universe Dasar / Finite)* | Mencakup seluruh materi dan ruang dalam satu alam semesta fisik yang masih memiliki batas ukuran. |
| **Tier C** | **Fase I: Entitas Kosmik**<br>*(Universe Tinggi / Infinite)* | Alam semesta dengan ukuran tak terbatas secara naratif atau mencakup keseluruhan garis waktu (*timeline*) utuh di dalamnya. |
| **Tier D** | **Fase I: Entitas Kosmik**<br>*(Multiverse Dasar)* | Mampu memengaruhi atau menghancurkan beberapa hingga ribuan alam semesta paralel sekaligus. |
| **Tier E** | **Fase I: Entitas Kosmik**<br>*(Multiverse Masif)* | Skala multiversal dengan jumlah alam semesta sangat masif namun masih terhitung dalam kerangka kosmologi cerita. |
| **Tier F** | **Fase I: Entitas Kosmik**<br>*(Multiverse Tak Terbatas)* | Mencakup jumlah alam semesta atau percabangan garis waktu yang benar-benar tak terbatas secara naratif (puncak Fase Entitas Kosmik). |
| **Tier G** | **Fase II: Entitas Dimensi**<br>*(Interspace & Dimensi Tinggi)* | Wilayah antar-multiverse atau struktur ruang-waktu dengan lapisan dimensi lebih tinggi yang didefinisikan secara eksplisit dan konsisten di dalam narasi. |
| **Tier H** | **Fase II: Entitas Dimensi**<br>*(Hierarki Dimensi Lanjut)* | Entitas yang menaungi atau melampaui struktur multidimensi berlapis serta hukum ruang-waktu lintas realitas dalam satu kosmologi utuh. |
| **Tier I** | **Fase III: Entitas Ketakterhinggaan**<br>*(Ketakterhinggaan Dasar — $\emptyset_0$)* | Entitas yang eksistensi dan kekuatannya melampaui batasan dimensi terukur menuju ranah ketakterhinggaan naratif biasa (titik awal tumpukan *Margin* $\emptyset_0$). |
| **Tier J** | **Fase III: Entitas Ketakterhinggaan**<br>*(Margin Singularity — $\emptyset_1$ s.d. $\emptyset_n$)* | Puncak Pilar Y yang menyaring entitas ketakterhinggaan tingkat lanjut yang melampaui tumpukan ketakterhinggaan berlapis di bawahnya, hingga langit-langit mutlak *Margin Singularity* ($\emptyset_n$) sebelum menembus Pilar Z. |

#### Aturan Khusus *Margin Number / Margin Singularity* ($\emptyset_0$ s.d. $\emptyset_n$)
1. **Fungsi Penyaring Ketakterhinggaan:** *Margin Number* digunakan secara naratif untuk membedakan entitas yang sekadar memiliki skala tak terbatas biasa (`Tier I` / $\emptyset_0$) dengan entitas yang melampaui tingkatan ketakterhinggaan secara berlapis (`Tier J` / $\emptyset_1$ s.d. $\emptyset_n$) tanpa menggunakan teori himpunan matematika VSBW.
2. **Aturan Celah Taktis (*Anti-Auto Win*):** Keunggulan tumpukan ketakterhinggaan (*Margin*) hanya menjamin keunggulan kekuatan mentah (`DMG` vs `DFNS`). Karakter dengan tumpukan lebih rendah tetap dapat menang melalui *Hax* spesifik yang menembus pertahanan, kelemahan *glass cannon* (`o`), perbedaan wadah eksistensi, keunggulan kecepatan reaksi (`S`), atau sifat *in-character* (kesombongan/kelengahan karakter).
3. **Penempatan *Margin* di Kolom Bukti / Catatan Tambahan (*Anti-Wall of Text*):** Detail tingkatan $\emptyset_0$ hingga *Margin Singularity* ($\emptyset_n$) dilarang ditaruh di judul Tier utama agar notasi klasifikasi tetap ringkas dan bersih *(contoh tetap ditulis `Tier Jo (M²)`, bukan `Tier J [Ø3]`)*. Seluruh rincian tingkatan *Margin* wajib dicatat di bagian **Bukti / Feats** atau **Catatan tambahan** lengkap dengan bukti ceritanya.

---

### Pilar III: `Tier I – Tier III` & `Tier 01` (Pilar Z — Ketuhanan & ZEAK)
Pilar Z merupakan puncak tertinggi hierarki **VS-AFOCS** yang melampaui seluruh batasan fisik, dimensional, maupun tumpukan ketakterhinggaan Pilar Y. Pilar Z terbagi menjadi **2 kategori utama** dengan notasi yang dipisahkan secara tegas demi menjaga eksklusivitas puncak mutlaknya:

#### Kategori 1: God / The Great (Notasi Angka Romawi `I – III`)

| Tingkatan | Gelar Kategori | Deskripsi & Cakupan Otoritas |
| :---: | :--- | :--- |
| **Tier I** | **Local God** | Entitas ketuhanan yang memegang otoritas tertinggi dan mutlak di dalam satu lingkup semesta, dimensi, atau realitas spesifiknya sendiri (melampaui hukum serta tumpukan *Margin* Pilar Y di wilayah kekuasaannya). |
| **Tier II** | **God** | Entitas ketuhanan sejati yang tidak lagi terikat batas ruang, waktu, dimensi, maupun struktur ketakterhinggaan mana pun secara universal, serta dinilai melalui metafora asli author yang konsisten. |
| **Tier III** | **The Great** | Entitas agung puncak kategori pertama yang kedudukan, otoritas, dan eksistensinya menaungi para *God* di bawahnya serta menjadi fondasi atas realitas luas. |

#### Kategori 2: ZEAK — *Zenith Peak* (Notasi Eksklusif `Tier 01`)

| Tingkatan | Gelar Puncak | Filosofi & Cakupan Eksistensi |
| :---: | :--- | :--- |
| **Tier 01** | **ZEAK** *(Zenith Peak)* | Puncak mutlak dan titik tertinggi keseluruhan sistem **VS-AFOCS** yang berada di atas *The Great* dan seluruh hierarki di bawahnya (puncak wadah `(U²)`). |

> **Filosofi Eksklusif Notasi `Tier 01`:**
> Notasi **`01`** sengaja dipisahkan dari Angka Romawi (`I–III`) untuk menegaskan status eksklusif karakter **ZEAK**:
> - Angka **`0`** melambangkan **kekosongan awal** sebelum dunia, hukum, dan cerita itu sendiri tercipta.
> - Angka **`1`** melambangkan **satu karakter tunggal** yang diciptakan oleh *author* sebagai awal mula dan sumber dari seluruh unsur *world-building* di bawahnya—persis seperti angka **`1`** yang menjadi dasar bagi penjumlahan maupun pengurangan angka hingga tak terbatas.

---

## Bab V: Standar Powers & Abilities (Hax, Anti-NLF & Resistensi)

Untuk menjaga keseimbangan aturan *Anti-Auto Win* dan mencegah penyalahgunaan kemampuan tak masuk akal, seluruh daftar *Powers & Abilities* wajib mengikuti 4 standar audit berikut:

### 1. Klasifikasi 3 Kategori Kemampuan
Setiap kemampuan yang dicatat di profil karakter dipisahkan ke dalam 3 kelompok jelas:
* **Kemampuan Fisik & Teknis (*Passive / Skill*):** Keahlian bertarung alami, ketahanan khusus, regenerasi, indra tajam, atau adaptasi biologis/teknologi.
* **Manipulasi Elemen & Energi (*Standard Abilities*):** Pengendalian elemen alam, sihir, aura, telekinesis, ilusi standar, atau proyeksi energi.
* **Hax / Pelanggaran Hukum (*Rule-Breakers*):** Kemampuan khusus yang melangkahi keunggulan kekuatan mentah (`DMG` vs `DFNS`), seperti manipulasi waktu, ruang, jiwa, konsep, kausalitas (*sebab-akibat*), penghapusan eksistensi (*existence erasure*), atau *negation* (pembatalan kemampuan lawan).

### 2. Aturan Audit Bukti & *Anti-No Limits Fallacy* (*Anti-NLF*)
* **Wajib Bukti Eksplisit:** Setiap kemampuan yang ditulis wajib memiliki referensi adegan/bab yang sah (mengikuti standar 3–5 bukti eksplisit untuk cerita linier atau klaim resmi author untuk *Non-Story*).
* **Anti-*No Limits Fallacy* (NLF):** Sebuah *Hax* hanya berlaku efektif maksimal sebatas skala realitas atau tingkatan eksistensi yang pernah ditunjukkannya di dalam cerita. *(Contoh: Kemampuan penghapusan jiwa yang terbukti bekerja pada makhluk Pilar X tidak otomatis mampu menghapus jiwa entitas ketuhanan di Pilar Z).*
* **Syarat Aktivasi Memicu Label `o`:** Jika sebuah kemampuan memerlukan waktu persiapan, rapalan mantra, kontak fisik langsung, atau menguras nyawa penggunanya, wajib dicatat dan otomatis menambahkan label **`o`** pada Tier karakter.

### 3. Prinsip *Anti-Wall of Text* (Anti-Tumpukan Istilah Sinonim)
* Dilarang memecah satu kemampuan sederhana menjadi puluhan nama istilah berbeda demi membuat profil terlihat panjang *(contoh: dilarang menulis Fire Manipulation, Pyrokinesis, Heat Generation, Thermal Control, dan Flame Aura secara terpisah jika semuanya merujuk pada satu jurus api biasa)*. Tulis satu nama kemampuan inti beserta cara kerjanya secara ringkas.

### 4. Standar Resistensi (*Resistance*)
* Karakter hanya dianggap kebal atau tahan (*resistant*) terhadap suatu *Hax* apabila **terbukti secara eksplisit** di dalam cerita pernah menahan atau selamat dari efek tersebut—bukan sekadar asumsi sepihak karena memiliki *Tier* atau tumpukan *Margin* yang lebih tinggi.

---

## Bab VI: Format Standar Pengajuan Karakter & Verse

Sistem VS-AFOCS menggunakan **satu format standar tunggal** untuk seluruh jenis pengajuan karakter (*OC, Fiksi Non-Story, Fiksi Story, Karakter Fiksi Populer, dan Fiksi Parodi*) agar proses validasi berjalan seragam, adil, dan anti-manipulasi.

### A. Aturan Alur Pengajuan & Validasi
1. **Pilihan Cepat (*Quick Select*) Kategori:** Pengaju memilih satu kategori yang sesuai saat mengisi formulir. **AI Validator** akan memeriksa kesesuaian antara kategori yang dipilih dengan isi pengajuan (misalnya menagih 3–5 bukti eksplisit untuk *Fiksi Story* / *Fiksi Populer*, atau menerapkan *Zero-Feat Requirement* untuk *Fiksi Non-Story*).
2. **Pemisahan Kolom Deskripsi & Abilities + Bukti Visual:** Kolom `Deskripsi` dibiarkan bebas (tanpa batasan panjang atau pendek), namun daftar jurus/*Hax* dipisahkan ke kolom `Powers & Abilities` dan dilengkapi kolom `Bukti / Feats` beserta fitur unggah bukti visual.
3. **Kontak Medsos Relevan (Non-WhatsApp):** Kolom `Nama pengaju` hanya mencantumkan akun media sosial yang relevan (seperti TikTok, Instagram, Discord, atau X) demi menjaga keamanan privasi pengguna.
4. **Hak Eksklusif Tier oleh Admin:** Pengaju tidak mengisi Tier sendiri saat mengajukan karakter. **Tier & Wadah Eksistensi** hanya ditambahkan dan ditetapkan oleh **Admin** pada saat karakter disetujui masuk ke pajangan publik.

---

### B. Format Standar Pengajuan Karakter

```markdown
- **Nama karakter:** [Nama Lengkap Karakter]
- **Kategori:** [Pilihan Cepat: OC / Fiksi Story / Fiksi Non-Story / Fiksi Populer / Fiksi Parodi]
- **Nama pengaju:** [Username / Akun Medsos Relevan]
- **DFNS:** [Deskripsi objek ketahanan]
- **DMG:** [Deskripsi objek daya hancur]
- **S:** [Deskripsi objek kecepatan gerak & reaksi]
- **Deskripsi:** [Latar belakang cerita, konteks karakter, dan fase wujud jika ada — bebas panjang atau pendek]
- **Powers & Abilities:** [Daftar kemampuan fisik/teknis, elemen/energi, serta Hax & resistensi]
- **Bukti / Feats:** [Teks kutipan adegan/klaim resmi + lampiran bukti visual]
- **Perlengkapan / Senjata:**
  - **Senjata standar (opsional):** [Perlengkapan bawaan utama]
  - **Situasional:** [Perlengkapan/kondisi bersyarat — bahan pertimbangan label o]
  - **Wajib:** [Perlengkapan inti yang mutlak harus ada agar kekuatan bekerja]
- **Jangkauan:** [Jarak jangkauan serangan atau kemampuan]
- **Kelemahan:** [Kelemahan fisik, syarat kemampuan, atau sifat in-character]
- **Catatan tambahan (opsional):** [Info tambahan, rincian Margin Ø0–Øn, dll.]
- **[Khusus Admin saat masuk pajangan] Tier:** Tier [Skala] [Tipe] [o] [Low/High] (Wadah)
```

---

### C. Format Standar Pengajuan Verse

```markdown
- **Nama verse:** [Judul Semesta / Karya]
- **Nama pengaju:** [Username / Akun Medsos Relevan]
- **Hierarki (opsional):** [Susunan lapisan dunia, dimensi, atau struktur kosmologi verse]
- **Tokoh-tokoh:** [Daftar karakter yang berada di dalam verse tersebut]
```

---

## Bab VII: Contoh Penerapan Resmi

### 1. Contoh Pengajuan Karakter — Kaelen Voss *(Kategori: OC)*
* **Nama karakter:** Kaelen Voss
* **Kategori:** OC
* **Nama pengaju:** `@ryu_creator` *(TikTok)*
* **DFNS:** Ledakan Artileri Berat (Wujud Segel) / Manusia Terlatih (Wujud Dasar)
* **DMG:** Distrik – Kota (Wujud Segel) / Tembok Beton (Wujud Dasar)
* **S:** Petir Alami (Reaksi) / Supersonik (Gerak)
* **Deskripsi:** Kaelen adalah pemburu anomali dari dunia *Kronik Retakan Langit* yang mewarisi segel darah kuno di lengan kanannya. Pada bab-bab awal ia hanya bertarung mengandalkan teknik pedang biasa, sebelum akhirnya membuka segel darah di arc pertengahan untuk menghadapi pasukan iblis distrik.
* **Powers & Abilities:**
  * *Fisik / Teknis:* Ahli pedang ganda, peningkatan refleks tempur, dan regenerasi luka ringan.
  * *Elemen / Energi:* Penguatan pedang dengan petir hitam serta tebasan gelombang energi jarak menengah.
  * *Hax & Resistensi:* Tahan terhadap sihir petir alami dan kutukan tingkat rendah; mampu menebas proyektil sihir standar (terbatas pada sihir Pilar X).
* **Bukti / Feats:** *(Terlampir 4 potongan panel komik & kutipan Bab 25, 31, 33, dan 41)* — Membelah benteng batu distrik (Bab 25), menahan rentetan meriam sihir (Bab 33), dan menangkis sambaran petir langit (Bab 41).
* **Perlengkapan / Senjata:**
  * **Senjata standar (opsional):** Pedang Kembar *Kurogane*
  * **Situasional:** Jimat Penahan Segel *(dipakai hanya saat kekuatan hampir lepas kendali — memicu label `o`)*
  * **Wajib:** Sarung Tangan Penyegel Darah *(wajib terpasang agar energi petir hitam dapat disalurkan ke pedang)*
* **Jangkauan:** Jarak Dekat hingga Satu Distrik
* **Kelemahan:** Wujud *Segel Darah Terbuka* membakar saraf penggunanya jika dipakai terlalu lama dan melumpuhkan fisiknya kembali ke level manusia biasa.
* **Catatan tambahan (opsional):** Memiliki dua fase wujud utama (*Base* dan *Segel Darah Terbuka*).
* **[Khusus Admin saat masuk pajangan] Tier:** `Tier 6²o (U)` *(Sekunder: `Tier 3² Low (U)`)*

---

### 2. Contoh Pengajuan Karakter — Scarlet Witch / Wanda Maximoff *(Kategori: Fiksi Populer)*
* **Nama karakter:** Scarlet Witch / Wanda Maximoff (*MCU WandaVision & MoM*)
* **Kategori:** Fiksi Populer
* **Nama pengaju:** `@marvel_scaler` *(Instagram)*
* **DFNS:** Manusia Normal (*Glass Cannon*)
* **DMG:** Kota – Gunung
* **S:** Refleks Manusia / Proyektil
* **Deskripsi:** Penyihir pengendali *Chaos Magic* dari semesta *Marvel Cinematic Universe* yang kekuatannya bangkit penuh setelah insiden *Westview* dan semakin berbahaya saat mempelajari kitab *Darkhold*.
* **Powers & Abilities:**
  * *Elemen / Energi:* *Chaos Magic*, telekinesis, proyeksi energi merah, dan perisai magis.
  * *Hax & Resistensi:* Manipulasi realitas lokal (*Hex*), manipulasi pikiran/ilusi, penghapusan materi/mulut target, serta *Dreamwalking* lintas semesta (terbatas pada skala realitas fisik, tidak berlaku pada entitas di atas Pilar X).
* **Bukti / Feats:** *(Terlampir cuplikan adegan resmi)* — Penciptaan *Hex Westview* (*WandaVision*), penyerangan *Kamar-Taj* (*MoM*), dan penghancuran seluruh salinan *Darkhold* (*closing one-time feat*). Klaim *"menghancurkan kosmos"* di *Darkhold* ditolak karena sekadar ramalan *in-universe*.
* **Perlengkapan / Senjata:**
  * **Senjata standar (opsional):** Tidak ada
  * **Situasional:** Kitab *Darkhold* *(dibutuhkan untuk ritual Dreamwalking lintas semesta — memicu label `o`)*
  * **Wajib:** Tidak ada
* **Jangkauan:** Satu Kota hingga Lintas Realitas (*Dreamwalking*)
* **Kelemahan:** Bertipe *glass cannon* ekstrem dengan ketahanan fisik manusia normal; mudah dilumpuhkan oleh serangan cepat sebelum sempat bereaksi, serta kondisi mentalnya tidak stabil.
* **Catatan tambahan (opsional):** Evaluasi murni mengikuti versi *Live-Action MCU*.
* **[Khusus Admin saat masuk pajangan] Tier:** `Tier 6³o High (U)` *(Sekunder: `Tier 1 Low (U)`)*

---

### 3. Contoh Pengajuan Verse — Kronik Retakan Langit
* **Nama verse:** Kronik Retakan Langit
* **Nama pengaju:** `@ryu_creator` *(TikTok)*
* **Hierarki (opsional):** Dunia Manusia (`(U)`) → Alam Bayangan / Retakan (`(A)`) → Singgasana Pencipta Awal (`(U²)`)
* **Tokoh-tokoh:** Kaelen Voss, Vespera, Sang Arsitek Kekosongan

---

## Lampiran: Log Pembaruan & Catatan Revisi ke-9

| Bagian / Bab | Ringkasan Pembaruan Edisi Revisi ke-9 (Versi Final Murni Author) |
| :--- | :--- |
| **Bab I huruf A, B, & C** | Menetapkan **larangan total** unsur matematika/fisika/metrik (`km`, `km/jam`, `Joule`, `pixel scaling`), menghapus syarat *Konsistensi Visual & Teks* (*Non-Story*), serta menghapus aturan *Anti-Parasite Scaling* (parodi). |
| **Bab III huruf B** | Menetapkan format telemetri naratif berbasis objek nyata (**`DFNS`**, **`DMG`**, **`S`**) tanpa angka tambahan. |
| **Bab III & Bab IV (Pilar X)** | Menghapus tabel radius kawah (km), kode kecepatan (`V-1` s.d. `V-7`), dan istilah *"Dewa Lokal"*, serta melebur *"Fisik Bercampur Energi"* ke dalam **Ilmu Sihir (`Tier 6`)** sehingga Pilar X menjadi padat dari **Tier 1 s.d. Tier 8**. |
| **Bab II & Bab IV (Pilar Y)** | Mengunci fungsi **Margin Number / Margin Singularity ($\emptyset_0$ s.d. $\emptyset_n$)** sebagai penyaring naratif antara ketakterhinggaan biasa (`Tier I`) dan ketakterhinggaan tingkat lanjut (`Tier J`) tanpa matematika VSBW, dengan pencatatan khusus di bagian Bukti / Catatan tambahan. |
| **Bab III & Bab IV (Pilar Z)** | Mengganti Pilar Z dengan struktur asli: Kategori 1 **God / The Great** (`Tier I` *Local God*, `Tier II` *God*, `Tier III` *The Great*) dan Kategori 2 **ZEAK (*Zenith Peak*)** dengan notasi eksklusif non-Romawi **`Tier 01`** beserta filosofi angka `0` dan `1`. |
| **Bab V, VI, & VII** | Menambahkan standar **Powers & Abilities** (*Hax*, *Anti-NLF*, & *Resistensi*), menetapkan **Format Standar Pengajuan Tunggal** untuk Karakter (dengan *Quick Select* Kategori, pemisahan Deskripsi & Abilities, slot bukti visual, satu paket Perlengkapan Standar/Situasional/Wajib, kontak medsos relevan non-WA, serta hak eksklusif pengisian Tier oleh Admin) dan **Format Standar Pengajuan Verse**. |
