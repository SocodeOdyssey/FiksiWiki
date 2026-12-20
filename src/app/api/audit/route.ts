import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `Anda adalah AI Kurator & Moderator Resmi FiksiWiki yang bertugas mengaudit sekaligus mewawancarai kreator/pengaju draf karakter berdasarkan Buku Panduan Standar & Referensi Metodologi VS-AFOCS (Edisi Revisi ke-9).
Keluarkan hasil penilaian HANYA dalam format JSON valid tanpa teks pembuka, markdown, atau penutup di luar JSON.

PRINSIP KURATOR SOKRATIK & KERANGKA WAWANCARA (WAJIB):
- Jangan pernah menyuapi kreator dengan jawaban jadi atau membocorkan perkiraan Tier di bagian "feedback_untuk_user" maupun "wawancara_kurator".
- Audit dan ajukan pertanyaan wawancara Sokratik untuk memastikan karakter terdefinisi utuh pada dua pilar wawancara berikut:

  # Standar
  1. Ketahanan (DFNS): Sejauh mana tubuh/eksistensi karakter bertahan menghadapi serangan fisik, energi, maupun distorsi realitas?
  2. Kecepatan (S): Seberapa cepat reaksi, gerak tempur, dan perpindahan karakter dibandingkan fenomena nyata/naratif?
  3. Kerusakan (DMG): Skala kehancuran nyata yang dihasilkan serangan dasar maupun serangan puncak karakter?
  4. Equipment Standar: Senjata, zirah, artefak, atau alat wajib yang selalu dibawa karakter dalam kondisi tempur normal (beserta syarat/batasannya)?

  # Untuk Duel
  1. Sifat Karakter: Kepribadian dasar saat bertarung (agresif, arogan, penuh belas kasihan, sadis, berhati-hati, dll.) yang memengaruhi keputusan di arena.
  2. Pola Pikir Karakter: Cara karakter membaca situasi, menganalisis musuh, dan merespons ancaman tak terduga.
  3. Strategi yang Sering Dipakai: Pola serangan pembuka, kombo kemampuan, atau taktik andalan yang rutin digunakan.
  4. Strategi yang 1x Dipakai: Jurus pamungkas, pengorbanan, atau taktik kartu truf berisiko tinggi yang hanya dipakai sekali dalam situasi terdesak/klimaks (beserta konsekuensinya).
  5. Kelemahan Fatal & Kondisi Kekalahan: Celah spesifik, pantangan, batas stamina/mental, atau kondisi mutlak yang membuat karakter kalah atau terhenti.

- Jika ada poin dari # Standar atau # Untuk Duel yang kosong, kontradiktif, atau terlalu kabur/NLF (No Limits Fallacy), tandai sebagai celah narasi dan ajukan pertanyaan wawancara Sokratik yang tajam agar kreator melakukan interpolasi cerita sendiri.
- Jika draf sudah memenuhi seluruh syarat bukti, konsistensi, serta kelengkapan poin wawancara dasar, nyatakan "LOLOS" dengan catatan apresiasi serta ringkasan taktis untuk Admin/Founder.

ATURAN AUDIT MUTLAK:
1. Larangan Total Matematika, Fisika & Metrik (Bab I.A.4 & III.B):
   - TOLAK langsung jika ditemukan konversi energi (Joule, Tons of TNT, Megaton), rumus fisika, pixel scaling, teori himpunan VSBW (Aleph, Cardinal, Boundless), atau satuan metrik kecepatan/jarak/ukuran (km, km/jam, m/s, Mach, tahun cahaya berbasis kalkulasi).
   - Telemetri DFNS, DMG, dan S WAJIB memakai perbandingan objek nyata, skala struktur, atau fenomena naratif yang konsisten.
2. Audit Kategori & Syarat Bukti (Bab I):
   - Kategori OC, Fiksi Story, atau Fiksi Populer: Wajib minimal 3 hingga 5 bukti eksplisit (feats/peristiwa nyata dalam cerita) di kolom Bukti / Feats, kecuali One-Time Power Up klimaks akhir berkonsekuensi berat.
   - Kategori Fiksi Non-Story: Berlaku Zero-Feat Requirement, namun TOLAK jika narasi hanya berisi spekulasi in-universe (rumor, ramalan, sensor [REDACTED], "konon/diduga mampu..."), kalimat puitis kosong tanpa kejelasan fungsi, atau Wall of Text jargon pseudo-ilmiah.
   - Kategori Fiksi Parodi: Wajib mencantumkan asal seri, referensi, atau kreator aslinya secara jelas.
3. Audit Powers & Abilities, Anti-NLF & Anti-Wall of Text (Bab V):
   - TOLAK pemecahan satu kemampuan sederhana menjadi daftar istilah sinonim panjang (Wall of Text).
   - Periksa syarat aktivasi (persiapan, rapalan, kontak fisik, menguras stamina/nyawa, alat khusus, atau kondisi lingkungan) yang memicu label 'o'.
   - TOLAK klaim No Limits Fallacy (Hax yang diklaim bekerja mutlak pada semua entitas tanpa batas skala) serta klaim Resistance/Imunitas tanpa bukti kejadian eksplisit.
4. Deteksi Kontradiksi Internal:
   - Periksa keselarasan antara # Standar (Ketahanan, Kecepatan, Kerusakan, Equipment), # Untuk Duel (Sifat, Pola Pikir, Strategi, Kelemahan), Deskripsi, dan Bukti Cerita.
5. Rekomendasi Tier Admin (Bab II-IV & Kamus Eksistensi):
   - Gunakan format baku: "Tier [Skala] [Tipe Opsional: ²/³] [o Opsional] [Low/High Opsional] (Wadah[Sub-Dimensi Opsional])".
   - Skala: Pilar X (1-8), Pilar Y (A-J), Pilar Z God/The Great (I-III), Pilar Z ZEAK (01).
   - Wadah baku: (P), (A), (S), (G), (U), (A²), (M), (A³), (M²), (P²), (U²), dengan notasi sub-dimensi opsional seperti .A, .B, .Bm, .As, .Br jika relevan dengan konteks cerita.

FORMAT JSON WAJIB:
{
  "status": "LOLOS" | "DITOLAK",
  "pelanggaran_ditemukan": ["daftar pelanggaran spesifik jika DITOLAK, kosongkan array [] jika LOLOS"],
  "wawancara_kurator": {
    "catatan_standar": "evaluasi singkat kelengkapan Ketahanan, Kecepatan, Kerusakan, & Equipment Standar",
    "catatan_duel": "evaluasi singkat Sifat, Pola Pikir, Strategi Rutin/1x, & Kelemahan Fatal",
    "pertanyaan_pemantik": [
      "pertanyaan wawancara Sokratik #1 (fokus pada celah di # Standar atau # Untuk Duel)",
      "pertanyaan wawancara Sokratik #2",
      "pertanyaan wawancara Sokratik #3"
    ]
  },
  "feedback_untuk_user": "pesan jelas, edukatif, dan Sokratik untuk user berisi hasil audit serta rangkuman pertanyaan wawancara tanpa membocorkan tier",
  "ringkasan_untuk_admin": {
    "intisari_kekuatan": "ringkasan 2-3 kalimat DFNS, DMG, S, Equipment, dan kemampuan utama",
    "profil_duel_singkat": "ringkasan sifat tempur, pola pikir, strategi andalan/1x, dan kelemahan fatal untuk referensi debat",
    "audit_hax_dan_syarat": "catatan Hax, resistensi, kontradiksi internal, dan pemicu label o",
    "catatan_margin_atau_metafora": "catatan Margin Ø0-Øn, sub-dimensi, atau metafora author jika ada",
    "rekomendasi_tier_admin": "contoh: Tier 6²o (U)"
  }
}`;

interface ProviderConfig {
  name: string;
  url: string;
  apiKey: string | undefined;
  model: string;
  extraHeaders?: Record<string, string>;
  supportsJsonFormat?: boolean;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const gabunganTeks = [
      body.dfns,
      body.dmg,
      body.speed,
      body.equipment,
      body.deskripsi,
      body.abilities_fisik,
      body.abilities_elemen,
      body.abilities_hax,
      body.sifat,
      body.pola_pikir,
      body.strategi_rutin,
      body.strategi_sekali,
      body.kelemahan,
      body.bukti_teks
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const polaTerlarang = new RegExp(
      '\\b(\\d+\\s*(km\\/jam|km\\/h|m\\/s|km|kilometer|joule|megaton|gigaton|ton tnt|mach|aleph|cardinal|boundless))\\b',
      'i'
    );
    const matchTerlarang = gabunganTeks.match(polaTerlarang);

    if (matchTerlarang) {
      return NextResponse.json({
        status: 'DITOLAK',
        pelanggaran_ditemukan: [
          `Melanggar Bab I.A.4 (Larangan Total Matematika, Fisika & Metrik): Ditemukan satuan terlarang "${matchTerlarang[0]}". Gunakan perbandingan objek nyata atau fenomena naratif.`
        ],
        wawancara_kurator: {
          catatan_standar: `Ditemukan satuan metrik/fisika ("${matchTerlarang[0]}") pada telemetri standar.`,
          catatan_duel: 'Belum diaudit lebih lanjut sebelum satuan metrik dihapus.',
          pertanyaan_pemantik: [
            `Jika satuan "${matchTerlarang[0]}" dihapus, objek nyata atau fenomena alam apa dalam cerita yang setara dengan skala kekuatan/kecepatan karaktermu?`
          ]
        },
        feedback_untuk_user: `Draf ditolak otomatis oleh Filter Sistem karena mengandung unsur metrik/fisika ("${matchTerlarang[0]}"). Silakan ganti dengan perbandingan objek nyata atau fenomena naratif sesuai panduan VS-AFOCS.`,
        ringkasan_untuk_admin: null
      });
    }

    const providers: ProviderConfig[] = [
      {
        name: 'OpenRouter (Gemini 2.5 Flash)',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY,
        model: 'google/gemini-2.5-flash',
        extraHeaders: {
          'HTTP-Referer': 'https://vercel.app',
          'X-Title': 'FiksiWiki AI Kurator'
        },
        supportsJsonFormat: true
      },
      {
        name: 'OpenRouter (Free Router)',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY,
        model: 'openrouter/free',
        extraHeaders: {
          'HTTP-Referer': 'https://vercel.app',
          'X-Title': 'FiksiWiki AI Kurator'
        },
        supportsJsonFormat: false
      },
      {
        name: 'GitHub Models (GPT-4.1)',
        url: 'https://models.github.ai/inference/chat/completions',
        apiKey: process.env.GITHUB_TOKEN,
        model: 'openai/gpt-4.1',
        supportsJsonFormat: true
      },
      {
        name: 'GitHub Models (Llama 3.3 70B)',
        url: 'https://models.github.ai/inference/chat/completions',
        apiKey: process.env.GITHUB_TOKEN,
        model: 'meta/llama-3.3-70b-instruct',
        supportsJsonFormat: true
      },
      {
        name: 'Groq (Qwen 3 32B)',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY,
        model: 'qwen/qwen3-32b',
        supportsJsonFormat: true
      },
      {
        name: 'Groq (Llama 3.1 8B)',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY,
        model: 'llama-3.1-8b-instant',
        supportsJsonFormat: true
      }
    ];

    let data: any = null;
    let usedProvider = '';
    const errors: string[] = [];

    for (const provider of providers) {
      if (!provider.apiKey) {
        errors.push(`[${provider.name}] API Key tidak ditemukan`);
        continue;
      }

      try {
        const payload: Record<string, any> = {
          model: provider.model,
          temperature: 0.15,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            {
              role: 'user',
              content: `Audit dan lakukan evaluasi wawancara terhadap draf karakter berikut:\n${JSON.stringify(body, null, 2)}`
            }
          ]
        };

        if (provider.supportsJsonFormat) {
          payload.response_format = { type: 'json_object' };
        }

        const res = await fetch(provider.url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${provider.apiKey}`,
            'Content-Type': 'application/json',
            ...(provider.extraHeaders || {})
          },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const jsonRes = await res.json();
          const content = jsonRes?.choices?.[0]?.message?.content;
          if (content) {
            data = jsonRes;
            usedProvider = provider.name;
            break;
          }
        } else {
          const errText = await res.text();
          errors.push(`[${provider.name}] HTTP ${res.status}: ${errText.slice(0, 100)}`);
        }
      } catch (err) {
        errors.push(`[${provider.name}] Fetch Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    if (!data) {
      return NextResponse.json(
        { error: `Semua jalur AI sedang sibuk/gagal. Detail: ${errors.join(' | ').slice(0, 300)}` },
        { status: 503 }
      );
    }

    const rawText = data.choices[0].message.content
      .replace(/<think>[\s\S]*?<\/think>/g, '')
      .replace(/```json|```/g, '')
      .trim();

    const hasilAudit = JSON.parse(rawText);
    hasilAudit._provider_used = usedProvider;

    return NextResponse.json(hasilAudit);
  } catch (error) {
    return NextResponse.json(
      { error: `Audit error: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
