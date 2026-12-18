# OrgStudio

**Interactive Multi-Template Organization Design Studio & Talent Directory — with AI Resume Import Skill.**

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

OrgStudio is a 100% client-side, privacy-first visual organization design board built with **Vite + React + TypeScript**. It runs directly in any modern browser (via GitHub Pages or as a **single zero-dependency offline HTML file**) and ships with **8 deep, rule-driven templates** covering diverse global enterprise and public-sector structures.

---

## Key Features

- **Interactive Org Design Canvas**: Smooth zoom/pan, drag-and-drop reorganization (move units under another unit or merge units with confirmation), drag people to assign/swap/dual-hat (`concurrent`) leadership slots, assign members, designate succession pipelines (`Ready Now` / `1–2 Years` / `2+ Years`), and drop back to the Unassigned Pool.
- **Multi-Scenario Modeling & Diff**: Keep a read-only Baseline scenario, fork proposals automatically on edit, compare headcount/units/role changes live against Baseline, and inspect full Undo/Redo (`Ctrl+Z` / `Ctrl+Y`) history.
- **Full-Field Real-Time Synced Editing**: Edit every org unit field and every employee profile field (including template-specific domain fields, photos, and work experience timelines) directly in the Inspector or Talent Directory with instant two-way synchronization.
- **8 Built-in Deep Rule-Driven Templates (+ Custom JSON Templates)**:
  - 🏭 **Japanese Enterprise (`jp-enterprise`)** — Bu / Ka / Kei / Kumi hierarchy, Seigi vs Gino headcount ratio, Mid-term budget, retirement & succession alerts.
  - 🗽 **US Enterprise (`us-enterprise`)** — C-Suite / VP / Director / Squad, IC vs Management tracks, FTE vs Contractor cap, Cost Center, Span of Control.
  - 🏛️ **Chinese SOE (`cn-soe`)** — Group / Dept / Division / Section / Crew, Political Status, Professional Title, Formal vs Contingent ratio.
  - 🚀 **Chinese Private / Tech (`cn-private`)** — BG / BU / Center / Dept / Squad, P/M dual career ladder, G&A ratio.
  - 🇪🇺 **European Enterprise (`eu-enterprise`)** — Executive Board (Vorstand), independent Works Council unit, Legal Entity, Tariff Band, Fixed-Term cap.
  - 🌍 **NGO / Nonprofit (`ngo`)** — Board / Secretariat / Programs / Field Missions, Funding Source, Core vs Grant-Funded vs Volunteer ratio.
  - 🎓 **University / Research Institute (`university`)** — University / School / Department / Lab / Admin Office, Academic Title & Tenure-Track, Admin staff ratio.
  - ⚖️ **Government Agency (`government`)** — Agency / Division / Section / Affiliated Center, Civil Service Grade, Establishment Type, Auxiliary contract cap.
- **Responsive Sortable Talent Directory**: Full-text search, category & rank filters, natural `Intl.Collator` column sorting, compact/detailed modes, photo lightbox, and one-click jump back to the Org Chart.
- **Trilingual UI (`中文` / `English` / `日本語`) & Adaptive Dark/Light Mode**: Standard JSON locale files (`src/i18n/`) for easy community localization.
- **One-Click Exports**: Printable/PDF Org Restructuring Proposal (HTML), Org Changes CSV (Excel), Talent Directory CSV (Excel), Full Workspace Backup JSON, and Standardized System-Integration JSON.
- **Companion AI Skill (`skills/org-resume-import`)**: Parse single or batch PDF / Word (`.docx`) / Markdown / TXT resumes into validated `org-resume-v2` JSON and import them cleanly into the Unassigned Pool.

---

## Quick Start

```bash
npm install
npm run dev
```

### Build for Web / GitHub Pages

```bash
npm run build
```

### Build Offline Single-File HTML

Generates a completely self-contained `dist-singlefile/index.html` you can double-click locally with zero internet or server required:

```bash
npm run build:singlefile
```

### Run Tests

```bash
npm test
```

---

## Using the Companion Resume Import Skill

The repository includes an AI Agent Skill at [`skills/org-resume-import/SKILL.md`](./skills/org-resume-import/SKILL.md) with a zero-dependency Python helper (`skills/org-resume-import/scripts/extract_and_validate.py`).

1. Copy `skills/org-resume-import/` into your agent's skills directory (e.g., `~/.gemini/config/skills/org-resume-import/` or `.agents/skills/org-resume-import/`).
2. Ask your agent: *"Use org-resume-import to parse all resumes in `./candidates/` for the US Enterprise template."*
3. In OrgStudio, click **Import Resumes**, drop the generated `.json` file, review the deduplication preview, and click **Confirm Import**.

See [`docs/RESUME_IMPORT_SCHEMA.md`](./docs/RESUME_IMPORT_SCHEMA.md) and [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md) for schema details.

## License

[MIT](./LICENSE)
