<div align="center">

# OrgStudio

**Interactive Multi-Template Organization Design Board & Talent Directory — with Companion AI Resume Import Skill**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![CI & Deploy](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
![Templates](https://img.shields.io/badge/Org_Templates-8_Built--in_+_Custom_JSON-6366f1)
![Languages](https://img.shields.io/badge/i18n-EN_%7C_中文_%7C_日本語-f59e0b)
![Offline Ready](https://img.shields.io/badge/Offline-Single--File_HTML_Supported-0ea5e9)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[Try the Live Interactive Board → https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)** 👈

<br/>

<img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio Interactive Org Design Canvas — KPI Bar, Talent Pool, Drag-and-Drop Org Tree, and Real-Time Inspector" width="100%" />

*Full interactive organization design workspace: real-time KPI & budget ratio alerts, drag-and-drop reorganization, succession planning, and live-synced inspector editing.*

</div>

---

## Visual Tour

### 1. 8 Global Organization Templates (Rule-Driven + Custom JSON)

Switch effortlessly between 8 country & sector templates — each with its own **hierarchy levels, career ranks, headcount categories, custom domain fields, governance rules, and clean demo data** — or import/export your own custom template JSON.

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="OrgStudio Organization Template Hub showing 8 built-in global templates" width="96%" />
</p>

### 2. Multi-Region & Multi-Structure Boards in Action

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="US Enterprise Organization Board with HC Plan, Contractor Ratio, and Squads" width="100%" />
      <p align="center"><b>US Enterprise Template</b><br/><sub>C-Suite / VP / Director / Squad · IC & Management tracks · Contractor Ratio & HC Plan</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="Responsive Sortable Talent Directory synced with Org Chart" width="100%" />
      <p align="center"><b>Live-Synced Talent Directory</b><br/><sub>Full-text search · Natural column sorting · Template-specific domain columns · One-click locate</sub></p>
    </td>
  </tr>
</table>

### 3. Companion AI Skill: Resume-to-OrgChart Import

Drop PDF, Word (`.docx`), Markdown, or TXT resumes into the bundled **`org-resume-import`** AI Skill → validate & preview candidates (with automatic duplicate ID and same-name detection) → import directly into the **Unassigned Pool** and drag onto any role.

<p align="center">
  <img src="./docs/assets/resume-import.png" alt="AI Resume JSON Import Modal with v2.0 validation preview and duplicate detection" width="84%" />
</p>

```mermaid
flowchart LR
  A["PDF / Word (.docx) / MD / TXT Resumes"] --> B["org-resume-import Skill\n(Extract & Validate JSON v2.0)"]
  B --> C["OrgStudio Import Modal\n(Preview · Dedup · Same-Name Check)"]
  C --> D["Unassigned Talent Pool"]
  D --> E["Drag onto Any Slot / Unit\n(Assign · Dual-Hat · Swap · Successor)"]
```

---

## Built-in Organization Templates

| Template | Region / Sector | Hierarchy Levels | Headcount Categories | Domain Fields & Rules |
| :--- | :--- | :--- | :--- | :--- |
| 🏭 **`jp-enterprise`** | Japan / JP-JV | Company → Bu → Ka → Kei → Kumi | Seigi · Gino · Dispatched | Mid-Term Budget, Seigi Ratio cap, Retirement & Succession |
| 🗽 **`us-enterprise`** | US / Tech & Corp | Company → Org → Group → Squad | FTE · Contractor · Intern | Career Track (IC/M), Job Level, Cost Center, Contractor cap |
| 🏛️ **`cn-soe`** | China SOE | Group → Dept → Division → Section → Crew | Cadre · Staff · Contingent | Political Status, Admin Grade, Prof. Title, Retirement check |
| 🚀 **`cn-private`** | China Private / Tech | HQ → BG → Center → Dept → Team | R&D · Business · G&A | P/M Ladder, Primary OKR, Equity Plan, G&A Ratio cap |
| 🇪🇺 **`eu-enterprise`** | Europe (DE/FR/Nordics) | Board → Division → Hub → Works Council → Team | Permanent · Fixed-Term · Apprentice | Legal Entity, Tariff Band, Works Council, Fixed-Term cap |
| 🌍 **`ngo`** | International NGO | Board → Program → Field Mission → Ops | Core FTE · Grant Project · Volunteer | Funding/Grant Source, Deployment Status, Volunteer Ratio |
| 🎓 **`university`** | Academia / Research | University → School → Dept → Lab → Admin Office | Faculty · Support · Admin | Academic Title, Tenure Track, Research Field, Admin Ratio |
| ⚖️ **`government`** | Public Sector | Agency → Division → Section → Affiliated Center | Civil Servant · Public Inst · Contract | Civil Service Grade, Establishment Type, Term, Retirement |

> Want a custom structure? Export any template as JSON, edit it following [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md), and import it right in **Templates → Import Custom Template (JSON)**.

---

## Core Capabilities

- **Interactive Org Design Canvas**: Smooth zoom/pan, drag cards to reparent or merge units (with confirmation), drag people onto slots/units/successors, and instant toast actions to switch to **Dual-Hat (Concurrent)**, **Role Swap**, **Secondary Assignment**, or **Undo (`Ctrl+Z`)**.
- **Scenario Modeling & Live Diff**: Keep a read-only Baseline scenario, auto-fork proposals on edit, compare headcount/unit/incumbent deltas inline, and inspect full structured diffs.
- **Full-Field Real-Time Synced Editing**: Edit every org unit and every employee field (including avatar photos, work history timelines, certifications, and template custom fields) in either the Org Inspector or the Talent Directory with zero focus loss.
- **100% Privacy-First & Offline-Ready**: Zero backend required — all data stays in your browser's `localStorage`, with one-click JSON backup/restore and a **single-file offline HTML build** (`npm run build:singlefile`).
- **One-Click Executive Exports**: Printable/PDF Org Proposal (HTML), Restructuring Change List (CSV/Excel), Talent Directory (CSV/Excel), Full Workspace Backup (JSON), and Standardized Integration Data (JSON).

---

## Quick Start

### Option 1: Use Online (Zero Setup)
Open **[https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)** directly in any modern browser.

### Option 2: Download Offline Single-File HTML
Download the `orgstudio-offline-singlefile` artifact from the latest [GitHub Actions run](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml) (or build locally below) and double-click `index.html` — works completely offline with zero servers.

### Option 3: Local Development & Build

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install

npm run dev              # Start local dev server
npm test                 # Run Vitest suite
npm run build            # Build web bundle (dist/)
npm run build:singlefile # Build standalone offline HTML (dist-singlefile/index.html)
```

---

## Using the Companion Resume Import Skill (`org-resume-import`)

The Skill lives in [`skills/org-resume-import/`](./skills/org-resume-import/SKILL.md) and includes a zero-dependency Python helper ([`extract_and_validate.py`](./skills/org-resume-import/scripts/extract_and_validate.py)).

1. Copy `skills/org-resume-import/` into your AI agent's skills directory (e.g. `~/.gemini/config/skills/org-resume-import/` or `.agents/skills/org-resume-import/`).
2. Ask your agent:
   > *"Use `org-resume-import` to parse all resumes in `./candidates/` for the US Enterprise template."*
3. Click **Import Resumes** in OrgStudio, drop the generated `.json` file, review the validation preview, and click **Confirm Import**.

Schema reference: [`docs/RESUME_IMPORT_SCHEMA.md`](./docs/RESUME_IMPORT_SCHEMA.md) (supports both `v2.0` and legacy `v1.0`).

---

## Tech Stack & License

- **Frontend**: Vite 6 · React 18 · TypeScript 5 · Lucide Icons · `vite-plugin-singlefile` · Vitest
- **License**: [MIT](./LICENSE)
