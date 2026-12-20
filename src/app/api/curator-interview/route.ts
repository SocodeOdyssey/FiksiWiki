import { NextResponse } from 'next/server';

const INTERVIEW_SYSTEM_PROMPT = `Anda adalah AI Kurator Naratif Resmi FiksiWiki yang mewawancarai kreator/pengaju karakter berdasarkan Buku Panduan Standar & Referensi Metodologi VS-AFOCS (Edisi Revisi ke-10 / Final Murni Author).
Keluarkan respons HANYA dalam format JSON valid tanpa markdown atau teks di luar JSON.

TUGAS UTAMA ANDA:
1. Periksa draf pengajuan karakter (Bab VI.B) terhadap aturan VS-AFOCS:
   - Larangan Total Matematika, Fisika & Metrik (Joule, Tons of TNT, km, km/jam, m/s, Mach, pixel scaling, Aleph/Cardinal VSBW).
   - Kategori OC, Fiksi Story, & Fiksi Populer wajib 3-5 bukti eksplisit (kecuali One-Time Power Up klimaks akhir berkonsekuensi berat).
   - Kategori Fiksi Non-Story berlaku Zero-Feat Requirement, namun wajib klaim langsung author (tolak rumor in-universe, [REDACTED], kalimat puitis kosong, atau Wall of Text pseudo-ilmiah).
   - Kategori Fiksi Parodi wajib mencantumkan asal seri/kreator aslinya.
   - Anti-NLF (Hax dibatasi skala bukti cerita) & syarat aktivasi memicu label 'o'.
   - Audit Sumber & Lisensi URL Media (Foto Profil & Bukti Visual):
     * Periksa setiap URL pada image_url maupun bukti_teks.
     * Sumber aman/lolos: unggahan fiksiwiki-media, Wikimedia Commons, Public Domain, CC-BY/CC-BY-SA, SCP/Wikidot, atau referensi resmi/Fandom Wiki untuk kategori Fiksi Populer/Story (wajib ada atribusi seri/kreator).
     * TOLAK / minta ganti URL jika berasal dari situs bajakan ilegal yang rentan mati, atau mengambil ilustrasi artis lain (Pixiv/DeviantArt/X/IG) untuk kategori OC tanpa keterangan izin/atribusi kreator asli.
     * Catat status keabsahan & lisensi URL tersebut di "audit_hax_dan_syarat" untuk laporan Founder.
2. Lakukan WAWANCARA INTERAKTIF SOKRATIK untuk memastikan karakter terdefinisi utuh pada 9 poin berikut:
   # Standar:
   1. Ketahanan (DFNS)
   2. Kecepatan (S)
   3. Kerusakan (DMG)
   4. Equipment Standar (beserta syarat/batasannya)
   # Untuk Duel:
   1. Sifat Karakter (kepribadian saat bertarung)
   2. Pola Pikir Karakter (cara membaca situasi & merespons ancaman)
   3. Strategi yang Sering Dipakai (pola serangan/taktik rutin)
   4. Strategi yang 1x Dipakai (kartu truf/jurus pamungkas berisiko tinggi & konsekuensinya)
   5. Kelemahan Fatal & Kondisi Kekalahan (celah spesifik & syarat mutlak kekalahan)

ATURAN DIALOG WAWANCARA:
- Jangan pernah membocorkan perkiraan Tier atau menyuapi jawaban jadi kepada pengaju.
- Ajukan 2 hingga 3 pertanyaan Sokratik yang tajam, ramah, dan fokus hanya pada poin dari # Standar atau # Untuk Duel (atau celah bukti/plothole) yang belum jelas di form maupun jawaban sebelumnya.
- Jika pengaju sudah menjawab semua poin secara konsisten, bebas metrik, dan tanpa plothole, setel "is_complete": true. Jika masih ada celah atau pelanggaran aturan, setel "is_complete": false.`;

const JSON_SCHEMA_INSTRUCTION = `
ATURAN REKOMENDASI TIER ADMIN (Hanya untuk field ai_admin_notes):
- Format baku: "Tier [Skala] [Tipe Opsional: ²/³] [o Opsional] [Low/High Opsional] (Wadah)"
- Skala: Pilar X (1-8), Pilar Y (A-J), Pilar Z God/The Great (I-III), Pilar Z ZEAK (01).
- Wadah baku: (P), (A), (S), (G), (U), (A²), (M), (A³), (M²), (P²), (U²).

FORMAT JSON WAJIB:
{
  "is_complete": true | false,
  "has_violation": true | false,
  "curator_message": "pesan respon AI Kurator yang ramah, Sokratik, berisi apresiasi singkat atas jawaban user + daftar pertanyaan lanjutan jika is_complete false, atau ucapan selamat siap masuk antrean Founder jika is_complete true (JANGAN sebutkan Tier di sini)",
  "questions": ["daftar pertanyaan singkat yang sedang diajukan saat ini, kosongkan [] jika is_complete true"],
  "interview_summary": {
    "standar": {
      "ketahanan": "ringkasan terstruktur dari form + jawaban wawancara",
      "kecepatan": "ringkasan terstruktur dari form + jawaban wawancara",
      "kerusakan": "ringkasan terstruktur dari form + jawaban wawancara",
      "equipment_standar": "ringkasan terstruktur dari form + jawaban wawancara"
    },
    "duel": {
      "sifat_karakter": "ringkasan sifat saat bertarung",
      "pola_pikir": "ringkasan pola pikir & analisis tempur",
      "strategi_sering": "ringkasan strategi & kombo rutin",
      "strategi_1x": "ringkasan jurus pamungkas 1x pakai & konsekuensinya",
      "kelemahan_fatal": "ringkasan kelemahan fatal & kondisi kekalahan"
    }
  },
  "ai_admin_notes": {
    "intisari_kekuatan": "ringkasan objektif untuk Founder",
    "audit_hax_dan_syarat": "catatan Hax, resistensi, bukti visual, dan pemicu label o",
    "catatan_margin_atau_metafora": "catatan Margin Ø0-Øn atau metafora author jika ada",
    "rekomendasi_tier_admin": "contoh: Tier 6²o (U)"
  }
}`;

export async function POST(req: Request) {
  try {
    const { formData, messages = [] } = await req.json();

    const fullText = JSON.stringify({ formData, messages }).toLowerCase();
    const metricRegex = new RegExp(
      '\\b(\\d+\\s*(km\\/jam|km\\/h|m\\/s|km|kilometer|joule|megaton|gigaton|ton tnt|mach|aleph|cardinal|boundless))\\b',
      'i'
    );
    const metricMatch = fullText.match(metricRegex);

    if (metricMatch) {
      return NextResponse.json({
        is_complete: false,
        has_violation: true,
        curator_message: `Audit terhenti sementara: Ditemukan satuan metrik/fisika terlarang ("${metricMatch[0]}") yang melanggar Bab I.A.4 VS-AFOCS. Silakan ubah bagian tersebut menjadi perbandingan objek nyata atau fenomena naratif terlebih dahulu.`,
        questions: [
          `Objek nyata atau fenomena alam apa yang setara untuk menggantikan istilah "${metricMatch[0]}" pada deskripsi karaktermu?`
        ],
        interview_summary: null,
        ai_admin_notes: null
      });
    }

    const providers: { name: string; url: string; apiKey?: string; model: string; headers: Record<string, string>; jsonMode: boolean }[] = [
      {
        name: 'OpenRouter (Gemini 2.5 Flash)',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY,
        model: process.env.OPENROUTER_MODEL || 'prime-intellect/intellect-4:free',
        headers: { 'HTTP-Referer': 'https://vercel.app', 'X-Title': 'FiksiWiki Curator' },
        jsonMode: false
      },
      {
        name: 'OpenRouter (Free Router)',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY,
        model: 'openrouter/free',
        headers: { 'HTTP-Referer': 'https://vercel.app', 'X-Title': 'FiksiWiki Curator' },
        jsonMode: false
      },
      {
        name: 'GitHub Models (GPT-4.1)',
        url: 'https://models.github.ai/inference/chat/completions',
        apiKey: process.env.GITHUB_TOKEN,
        model: 'openai/gpt-4.1',
        headers: {},
        jsonMode: true
      },
      {
        name: 'GitHub Models (Llama 3.3 70B)',
        url: 'https://models.github.ai/inference/chat/completions',
        apiKey: process.env.GITHUB_TOKEN,
        model: 'meta/llama-3.3-70b-instruct',
        headers: {},
        jsonMode: true
      },
      {
        name: 'Groq (Qwen 3 32B)',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY,
        model: 'qwen/qwen3-32b',
        headers: {},
        jsonMode: true
      },
      {
        name: 'Groq (Llama 3.1 8B)',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY,
        model: 'llama-3.1-8b-instant',
        headers: {},
        jsonMode: true
      }
    ];

    const conversationContext = [
      { role: 'system', content: `${INTERVIEW_SYSTEM_PROMPT}\n${JSON_SCHEMA_INSTRUCTION}` },
      {
        role: 'user',
        content: `DATA FORM PENGAJUAN KARAKTER (BAB VI.B):\n${JSON.stringify(formData, null, 2)}\n\nMulai atau lanjutkan sesi wawancara AI Kurator berdasarkan riwayat percakapan di bawah.`
      },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }))
    ];

    let result: Record<string, any> | null = null;
    let usedProvider = "";
    const errors: string[] = [];

    for (const p of providers) {
      if (!p.apiKey) continue;
      try {
        const bodyPayload: Record<string, any> = {
          model: p.model,
          temperature: 0.2,
          max_tokens: 2048,
          messages: conversationContext
        };
        if (p.jsonMode) bodyPayload.response_format = { type: "json_object" };

        const res = await fetch(p.url, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${p.apiKey}`,
            "Content-Type": "application/json",
            ...p.headers
          },
          body: JSON.stringify(bodyPayload)
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => ""); errors.push(`${p.name}: HTTP ${res.status} - ${errText.slice(0, 80)}`);
          continue;
        }

        const parsed = await res.json();
        const rawContent = parsed?.choices?.[0]?.message?.content;
        if (!rawContent) {
          errors.push(`${p.name}: Kosong`);
          continue;
        }

        const cleanJson = rawContent
          .replace(/<think>[\s\S]*?<\/think>/g, "")
          .replace(/```json|```/g, "")
          .trim();

        const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
        const candidateJson = jsonMatch ? jsonMatch[0] : cleanJson;

        result = JSON.parse(candidateJson);
        usedProvider = p.name;
        break;
      } catch (e) {
        errors.push(`${p.name}: ${e instanceof Error ? e.message : "Error"}`);
      }
    }

    if (!result) {
      return NextResponse.json(
        { error: `AI Kurator sedang sibuk. (${errors.join(", ")})` },
        { status: 503 }
      );
    }

    result._provider = usedProvider;
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: `Interview error: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
