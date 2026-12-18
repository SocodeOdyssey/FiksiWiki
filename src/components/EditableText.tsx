"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { isFounderUser } from "@/lib/founder";

interface EditableTextProps {
  textKey: string;
  fallback: string;
  as?: "p" | "span" | "h1" | "h2" | "div";
  className?: string;
  multiline?: boolean;
}

export default function EditableText({
  textKey,
  fallback,
  as: Tag = "span",
  className = "",
  multiline = false,
}: EditableTextProps) {
  const [value, setValue] = useState(fallback);
  const [draft, setDraft] = useState(fallback);
  const [canEdit, setCanEdit] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    sb.from("site_texts")
      .select("content")
      .eq("key", textKey)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.content) {
          setValue(data.content);
          setDraft(data.content);
        }
      });

    sb.auth.getSession().then(({ data }) => {
      setCanEdit(isFounderUser(data.session?.user));
    });
    const { data: { subscription } } = sb.auth.onAuthStateChange((_ev, session) => {
      setCanEdit(isFounderUser(session?.user));
    });
    return () => subscription.unsubscribe();
  }, [textKey]);

  async function handleSave() {
    const sb = getSupabase();
    if (!sb) return;
    setSaving(true);
    const { error } = await sb
      .from("site_texts")
      .upsert({ key: textKey, content: draft, updated_at: new Date().toISOString() });
    if (!error) {
      setValue(draft);
      setEditing(false);
    }
    setSaving(false);
  }

  if (editing) {
    return (
      <span onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); }} className="block my-2 p-2.5 border border-amber-500/40 bg-[#111111] space-y-2">
        {multiline ? (
          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full bg-[#0A0A0A] border border-[#333333] p-2 text-xs font-sans text-[#EAE8E3]"
          />
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full bg-[#0A0A0A] border border-[#333333] px-2.5 py-1.5 text-xs font-sans text-[#EAE8E3]"
          />
        )}
        <span className="flex gap-2 font-mono text-[11px]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-3 py-1 bg-[#EAE8E3] text-[#0A0A0A] font-bold"
          >
            {saving ? "Menyimpan..." : "Simpan Teks"}
          </button>
          <button
            type="button"
            onClick={() => { setDraft(value); setEditing(false); }}
            className="px-3 py-1 border border-[#333333] text-[#EAE8E3]/70"
          >
            Batal
          </button>
        </span>
      </span>
    );
  }

  return (
    <Tag
      onDoubleClick={(ev) => {
        if (canEdit) { ev.preventDefault(); ev.stopPropagation(); setEditing(true); }
      }}
      title={canEdit ? "Ketuk 2x untuk mengedit teks (Founder)" : undefined}
      className={`${className} ${canEdit ? "cursor-pointer select-none" : ""}`}
    >
      {value}
    </Tag>
  );
}
