# FiksiWiki (FvsW) — Archival Character & Cosmology Database

> 🇮🇩 [Baca dalam Bahasa Indonesia](./README.md) | 📜 [VS-AFOCS Charter (EN)](./VS-AFOCS_CHARTER.en.md) | 📘 [Full Methodology Guide (EN)](./VS-AFOCS_GUIDE.en.md)

**Open-Source Narrative Tiering & Archival Wiki Engine** built on pure narrative literacy (**VS-AFOCS Narrative System**).

- **Founder & Original Author:** [XoxaMetraclov](https://github.com)
- **Live Demo:** [fiksiwiki.vercel.app](https://vercel.app)
- **License:** MIT License (Free to use, study, and modify with proper attribution).

---

> 📢 **OPEN FOR MAINTAINERS & CONTRIBUTORS:** **FiksiWiki** & the **VS-AFOCS System** are 100% Open-Source (MIT). If you are a *powerscaling* enthusiast, *lore* curator, or *developer* looking for a pure narrative alternative to *VS Battles Wiki (VSBW)* without math/physics scaling, this project is ready for you to adopt, maintain, and expand!

## ✨ Core Features

1. **VS-AFOCS Narrative Tiering System:**
   - Pure **narrative literacy** evaluation—zero physics formulas, energy conversions, or pixel scaling.
   - **3-Pillar Framework (X -> Y -> Z)**, 11 Existence Vessels `(P)-(U²)`, Object Telemetry (`DFNS`, `DMG`, `S`), and **Anti-NLF & Anti-Auto Win** doctrines.
2. **2-Stage Curation & Moderation Workflow:**
   - **Stage 1 (Pitching & 3-Slot Queue):** Concise concept submission capped at 3 active review slots.
   - **Persistent Interview Session:** Moderators/Founders can open a 2-way clarification room with custom SVG notifications before issuing a **Blank-Sheet Token Code (`FVSW-XXXX`)**.
   - **Stage 2 (Full-Screen Archival Editor):** Mobile-first editor with floating bottom toolbar above the mobile keyboard, text formatting (`B`, `I`, `U`), quick-reference drawer (`§`), and 4-corner drag-to-resize & pan image framing.
   - **72-Hour Voter Analysis:** Community peer-review period before the Founder sets the official Final Tier.

---

## 📜 Basic Rules & Independent Fork Clause

The **FiksiWiki** source code is open-source (MIT License), and individuals are welcome to create **independent versions** of this tiering system. However, any derivative system **must remain relevant and fully compliant** with the Basic Rules outlined in [VS-AFOCS_CHARTER.en.md](./VS-AFOCS_CHARTER.en.md).

> **Important:** If an independent version deviates even slightly from these Basic Rules, it **may no longer be called the "VS-AFOCS System"**.

---

## 🚀 Quick Local Setup

1. **Clone & Install:**
   ```bash
   git clone https://github.com
   cd FiksiWiki && npm install
   ```
2. **Database Setup (Supabase):**
   - Run `supabase/schema.sql` inside your Supabase **SQL Editor**.
   - Create a public Storage Bucket named `fiksiwiki-media`.
3. **Environment Variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GROQ_API_KEY`.
4. **Run Development Server:**
   ```bash
   npm run dev
   ```
