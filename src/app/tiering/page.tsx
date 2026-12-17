import fs from "fs";
import path from "path";
import Link from "next/link";

function renderLine(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="text-[#EAE8E3] font-semibold">{p.slice(2, -2)}</strong>;
    if (p.startsWith("*") && p.endsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={i} className="font-mono bg-[#141414] px-1 py-0.5 text-[#EAE8E3]">{p.slice(1, -1)}</code>;
    return p;
  });
}

export default function TieringPage() {
  const mdPath = path.join(process.cwd(), "src/app/tiering/tiering.md");
  const lines = fs.readFileSync(mdPath, "utf8").split("\n");

  const blocks: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(<pre key={i} className="p-3 bg-[#121212] border border-[#262626] font-mono text-[11px] overflow-x-auto my-3 whitespace-pre-wrap">{codeLines.join("\n")}</pre>);
    } else if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].includes("---")) {
      const headers = line.split("|").slice(1, -1).map((c) => c.trim());
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        i++;
      }
      blocks.push(
        <div key={i} className="overflow-x-auto border border-[#262626] my-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#262626] bg-[#121212] font-mono text-[11px] text-[#EAE8E3]/70">
                {headers.map((h, idx) => <th key={idx} className="py-2 px-3">{renderLine(h)}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626] align-top">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2 px-3">
                      {cell.split("<br>").map((sub, sIdx) => (
                        <span key={sIdx} className="block">{renderLine(sub)}</span>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    } else if (line.startsWith("# ")) {
      blocks.push(<h1 key={i} className="font-serif text-2xl sm:text-3xl font-bold text-[#EAE8E3] mt-2 mb-2">{renderLine(line.slice(2))}</h1>);
    } else if (line.startsWith("## ")) {
      blocks.push(<h2 key={i} className="font-serif text-xl font-semibold text-[#EAE8E3] mt-8 mb-3 pt-4 border-t border-[#262626]">{renderLine(line.slice(3))}</h2>);
    } else if (line.startsWith("### ")) {
      blocks.push(<h3 key={i} className="font-serif text-base sm:text-lg font-semibold text-[#EAE8E3] mt-5 mb-2">{renderLine(line.slice(4))}</h3>);
    } else if (line.startsWith("#### ")) {
      blocks.push(<h4 key={i} className="font-mono text-xs font-semibold text-[#EAE8E3] mt-4 mb-1.5">{renderLine(line.slice(5))}</h4>);
    } else if (line.startsWith("> ")) {
      blocks.push(<blockquote key={i} className="pl-3 border-l-2 border-[#404040] my-2 text-[#EAE8E3]/80">{renderLine(line.slice(2))}</blockquote>);
    } else if (line.trim() === "---") {
      blocks.push(<hr key={i} className="border-[#262626] my-6" />);
    } else if (line.trim() !== "") {
      blocks.push(<p key={i} className="my-2">{renderLine(line)}</p>);
    }
    i++;
  }

  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#0A0A0A] text-[#EAE8E3] px-5 py-10">
      <div className="w-full max-w-2xl mx-auto">
        <nav className="mb-8 flex items-center justify-between text-xs font-mono text-[#EAE8E3]/60 border-b border-[#262626] pb-3">
          <Link href="/" className="hover:text-white">← Kembali ke Indeks Utama</Link>
          <span>VS-AFOCS • REVISI KE-9</span>
        </nav>

        <div className="text-xs sm:text-sm leading-relaxed text-[#EAE8E3]/85">
          {blocks}
        </div>

        <footer className="mt-10 pt-4 border-t border-[#262626] flex justify-between text-[11px] font-mono text-[#EAE8E3]/45">
          <span>VS-AFOCS Edisi Revisi ke-9 • Murni Author</span>
          <Link href="/" className="hover:text-white">Indeks Utama ↑</Link>
        </footer>
      </div>
    </main>
  );
}
