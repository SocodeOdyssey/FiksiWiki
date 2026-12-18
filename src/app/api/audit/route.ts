import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `Anda adalah AI Moderator Resmi FiksiWiki yang bertugas mengaudit draf karakter berdasarkan Buku Panduan Standar & Referensi Metodologi VS-AFOCS (Edisi Revisi ke-9).
Keluarkan hasil penilaian HANYA dalam format JSON valid tanpa teks pembuka atau penutup di luar JSON.

ATURAN AUDIT MUTLAK:
1. Larangan Total Matematika, Fisika & Metrik (Bab I.A.4 & III.B): TOLAK langsung jika ditemukan konversi energi (Joule, Tons of TNT, Megaton), rumus fisika, pixel scaling, teori himpunan VSBW (Aleph, Cardinal, Boundless), atau satuan metrik kecepatan/jarak/ukuran (km, km/jam, m/s, Mach, tahun cahaya dalam angka metrik). Telemetri DFNS, DMG, dan S WAJIB memakai perbandingan objek nyata atau fenomena naratif.
2. Audit Kategori & Syarat Bukti (Bab I):
   - Kategori OC, Fiksi Story, atau Fiksi Populer: Wajib minimal 3 hingga 5 bukti eksplisit di kolom Bukti / Feats (kecuali One-Time Power Up klimaks akhir/berkonsekuensi berat).
   - Kategori Fiksi Non-Story: Berlaku Zero-Feat Requirement, namun TOLAK jika bukti berupa spekulasi in-universe (rumor, ramalan, [REDACTED], "diduga mampu..."), kalimat puitis kabur, atau Wall of Text jargon pseudo-ilmiah.
   - Kategori Fiksi Parodi: Wajib mencantumkan asal seri/kreator aslinya.
3. Audit Powers & Abilities, Anti-NLF & Anti-Wall of Text (Bab V):
   - TOLAK pemecahan satu kemampuan sederhana menjadi daftar istilah sinonim panjang.
   - Periksa syarat aktivasi (persiapan, rapalan, kontak fisik, menguras nyawa, alat khusus) yang memicu label 'o'.
   - Tolak klaim No Limits Fallacy (Hax tanpa batas skala) dan Resistance tanpa bukti eksplisit.
4. Deteksi Kontradiksi Internal antara DFNS, DMG, S, Deskripsi, dan Bukti.
5. Rekomendasi Tier Admin (Bab II-IV): Gunakan format baku "Tier [Skala] [Tipe Opsional: ²/³] [o Opsional] [Low/High Opsional] (Wadah)". Skala Pilar X (1-8), Pilar Y (A-J), Pilar Z God/The Great (I-III), Pilar Z ZEAK (01). Wadah baku: (P), (A), (S), (G), (U), (A²), (M), (A³), (M²), (P²), (U²).

FORMAT JSON WAJIB:
{
  "status": "LOLOS" | "DITOLAK",
  "pelanggaran_ditemukan": ["daftar pelanggaran spesifik jika DITOLAK"],
  "feedback_untuk_user": "pesan jelas untuk user",
  "ringkasan_untuk_admin": {
    "intisari_kekuatan": "ringkasan 2-3 kalimat DFNS, DMG, S, dan kemampuan utama",
    "audit_hax_dan_syarat": "catatan Hax, resistensi, kontradiksi, dan pemicu label o",
    "catatan_margin_atau_metafora": "catatan Margin Ø0-Øn atau metafora author jika ada",
    "rekomendasi_tier_admin": "contoh: Tier 6²o (U)"
  }
}`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const gabunganTeks = `${body.dfns} ${body.dmg} ${body.speed} ${body.deskripsi} ${body.abilities_fisik} ${body.abilities_elemen} ${body.abilities_hax} ${body.bukti_teks}`.toLowerCase();

    // 1. FILTER KODE LOKAL (Hemat Kuota AI dari pelanggaran metrik/matematika dasar)
    const polaTerlarang = /\b(\d+\s*(km\/jam|km\/h|m\/s|km|kilometer|joule|megaton|gigaton|ton tnt|mach|aleph|cardinal|boundless))\b/i;
    const matchTerlarang = gabunganTeks.match(polaTerlarang);

    if (matchTerlarang) {
      return NextResponse.json({
        status: 'DITOLAK',
        pelanggaran_ditemukan: [
          `Melanggar Bab I.A.4 (Larangan Total Matematika, Fisika & Metrik): Ditemukan satuan terlarang "${matchTerlarang[0]}". Gunakan perbandingan objek nyata atau fenomena naratif.`
        ],
        feedback_untuk_user: `Draf ditolak otomatis oleh Filter Sistem karena mengandung unsur metrik/fisika ("${matchTerlarang[0]}"). Silakan ganti dengan perbandingan objek nyata sesuai panduan VS-AFOCS.`,
        ringkasan_untuk_admin: null
      });
    }

    // 2. AUDIT KONTEKS DENGAN GROQ API (Auto-fallback model aktif)
    const models = [
      "llama-3.1-8b-instant",
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "qwen/qwen3-32b"
    ];

    let data: any = null;
    let lastErr = "";

    for (const model of models) {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Audit draf karakter berikut:\n${JSON.stringify(body, null, 2)}` }
          ]
        })
      });

      if (groqRes.ok) {
        data = await groqRes.json();
        break;
      }
      lastErr = `[${model}] HTTP ${groqRes.status}: ${await groqRes.text()}`;
    }

    if (!data) {
      return NextResponse.json({ error: lastErr.slice(0, 220) }, { status: 503 });
    }
    const rawText = data.choices[0].message.content.replace(/```json|```/g, "").trim();
    const hasilAudit = JSON.parse(rawText);

    return NextResponse.json(hasilAudit);
  } catch (error) {
    return NextResponse.json({ error: `Audit error: ${error instanceof Error ? error.message : String(error)}` }, { status: 500 });
  }
}
