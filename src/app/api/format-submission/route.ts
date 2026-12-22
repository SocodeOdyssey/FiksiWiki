import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content || content.trim().length < 20) {
      return NextResponse.json(
        { valid: false, reason: "Teks pengajuan terlalu singkat." },
        { status: 400 }
      );
    }

    const res = await fetch("https://groq.com", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Tugasmu HANYA merapikan format teks wiki PowerScale dan mengecek pelanggaran aturan dasar (SARA, kata kasar/toksik, spam/troll, atau klaim kosong tanpa penjelasan).
DILARANG menambah, mengurangi, atau mengubah makna argumen user.
Balas WAJIB dalam format JSON persis seperti ini:
{"valid": boolean, "reason": "alasan singkat bahasa Indonesia jika invalid, atau kosong jika valid", "formatted": "teks markdown yang sudah dirapikan paragraf & ejaannya"}`
          },
          { role: "user", content }
        ],
      }),
    });

    if (!res.ok) {
      // Fallback aman: kalau Groq lagi limit/sibuk, tetap loloskan teks asli user agar web tidak macet
      return NextResponse.json({ valid: true, reason: "", formatted: content });
    }

    const data = await res.json();
    const result = JSON.parse(data.choices[0].message.content);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, reason: "Terjadi kesalahan sistem." }, { status: 500 });
  }
}
