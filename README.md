<div align="center">

# OrgStudio

**Interactive Multi-Template Organization Design Board & Talent Directory — with Companion AI Resume Import Skill**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Try_Online-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![Download Offline HTML](https://img.shields.io/badge/Download-Offline_HTML_v1.0.0-10b981?style=for-the-badge&logo=html5)](https://github.com/aeioyu8/org-studio/releases/latest)
[![CI & Deploy](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1.svg)](./LICENSE)
![Templates](https://img.shields.io/badge/Templates-8_Global_+_Custom_JSON-0ea5e9)
![Languages](https://img.shields.io/badge/i18n-EN_%7C_中文_%7C_日本語-f59e0b)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[Try Live Online Board](https://aeioyu8.github.io/org-studio/)** &nbsp;·&nbsp; 💾 **[Download Single-File Offline HTML (Double-Click to Run)](https://github.com/aeioyu8/org-studio/releases/latest)**

<br/>

<img src="./docs/assets/demo-drag-drop.gif" alt="OrgStudio Interactive Drag-and-Drop Walkthrough: assign from pool, fill vacant slots, reorganize org hierarchy, live diff, and dark mode" width="100%" />

*Drag candidates from the Unassigned Pool → fill vacant leadership slots (with instant Dual-Hat / Swap / Undo actions) → drag org cards to restructure hierarchy → inspect live diffs → switch Dark Mode.*

</div>

---

## Why OrgStudio?

| 🔒 100% Private & Offline-Ready | 🌍 8 Global Rule-Driven Templates | 🤖 AI-Native Resume Pipeline |
| :--- | :--- | :--- |
| **Zero backend, zero cloud upload.** Download `OrgStudio-v1.0.0-offline.html` (~420 KB) from Releases and double-click it on air-gapped corporate laptops. | Not just static boxes — each country/sector template configures **hierarchy, ranks, headcount categories, domain fields, budget & ratio rules**. | Pair with the bundled **`org-resume-import`** Skill to convert folders of PDF/Word/Markdown resumes into validated JSON ready to drop into the Talent Pool. |

---

## Visual Tour

### 1. Full Org Design Studio (KPI Bar · Talent Pool · Org Canvas · Real-Time Inspector)

<p align="center">
  <img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio Org Design Canvas with KPI budget/ratio alerts and real-time Inspector" width="100%" />
</p>

### 2. 8 Global Organization Templates (+ Import/Export Custom JSON)

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="OrgStudio Organization Template Hub showing 8 built-in global templates" width="96%" />
</p>

### 3. Multi-Region Templates, Dark Mode & Live-Synced Talent Directory

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="US Enterprise Organization Board with HC Plan, Contractor Ratio, and Squads" width="100%" />
      <p align="center"><b>US Enterprise Template</b><br/><sub>C-Suite / VP / Director / Squad · IC & Management tracks · Contractor Ratio</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/dark-mode-diff.png" alt="Adaptive Dark Mode with Live Diff Inspector showing Unit and People Restructuring Changes" width="100%" />
      <p align="center"><b>Adaptive Dark Mode & Live Scenario Diff</b><br/><sub>Auto-forked baseline · Unit & role deltas · One-click Undo/Redo</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="Responsive Sortable Talent Directory synced with Org Chart" width="100%" />
      <p align="center"><b>Live-Synced Talent Directory</b><br/><sub>Full-text search · Natural column sorting · Template domain columns</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/resume-import.png" alt="AI Resume JSON Import Modal with v2.0 validation preview and duplicate detection" width="100%" />
      <p align="center"><b>AI Resume JSON Import & Dedup Preview</b><br/><sub>Schema v2.0 & v1.0 · Duplicate ID skip · Same-name warnings</sub></p>
    </td>
  </tr>
</table>

---

## Companion AI Skill: Resume-to-OrgChart Workflow

```mermaid
flowchart LR
  A["PDF / Word (.docx) / MD / TXT Resumes"] --> B["org-resume-import Skill\n(Extract & Validate JSON v2.0)"]
  B --> C["OrgStudio Import Modal\n(Preview · Dedup · Same-Name Check)"]
  C --> D["Unassigned Talent Pool"]
  D --> E["Drag onto Any Slot / Unit\n(Assign · Dual-Hat · Swap · Successor)"]
```

1. Copy [`skills/org-resume-import/`](./skills/org-resume-import/SKILL.md) (or download `org-resume-import-skill-v1.0.0.zip` from [Releases](https://github.com/aeioyu8/org-studio/releases/latest)) into your AI agent's skills directory (e.g. `~/.gemini/config/skills/org-resume-import/`).
2. Ask your agent: *"Use `org-resume-import` to parse all resumes in `./candidates/` for the US Enterprise template."*
3. Click **Import Resumes** in OrgStudio, drop the generated `.json` file, review the preview, and click **Confirm Import**.

---

## Built-in Organization Templates

| Template | Region / Sector | Hierarchy Levels | Headcount Categories | Domain Fields & Governance Rules |
| :--- | :--- | :--- | :--- | :--- |
| 🏭 **`jp-enterprise`** | Japan / JP-JV | Company → Bu → Ka → Kei → Kumi | Seigi · Gino · Dispatched | Mid-Term Budget, Seigi Ratio cap, Retirement & Succession |
| 🗽 **`us-enterprise`** | US / Tech & Corp | Company → Org → Group → Squad | FTE · Contractor · Intern | Career Track (IC/M), Job Level, Cost Center, Contractor cap |
| 🏛️ **`cn-soe`** | China SOE | Group → Dept → Division → Section → Crew | Cadre · Staff · Contingent | Political Status, Admin Grade, Prof. Title, Retirement check |
| 🚀 **`cn-private`** | China Private / Tech | HQ → BG → Center → Dept → Team | R&D · Business · G&A | P/M Ladder, Primary OKR, Equity Plan, G&A Ratio cap |
| 🇪🇺 **`eu-enterprise`** | Europe (DE/FR/Nordics) | Board → Division → Hub → Works Council → Team | Permanent · Fixed-Term · Apprentice | Legal Entity, Tariff Band, Works Council, Fixed-Term cap |
| 🌍 **`ngo`** | International NGO | Board → Program → Field Mission → Ops | Core FTE · Grant Project · Volunteer | Funding/Grant Source, Deployment Status, Volunteer Ratio |
| 🎓 **`university`** | Academia / Research | University → School → Dept → Lab → Admin Office | Faculty · Support · Admin | Academic Title, Tenure Track, Research Field, Admin Ratio |
| ⚖️ **`government`** | Public Sector | Agency → Division → Section → Affiliated Center | Civil Servant · Public Inst · Contract | Civil Service Grade, Establishment Type, Term, Retirement |

> Need another org model? Export any template as JSON, edit per [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md), or [request/submit a template](https://github.com/aeioyu8/org-studio/issues/new?template=new-template.yml)!

---

## Quick Start

### Option 1: Download & Double-Click (Zero Setup, 100% Offline)
Grab **`OrgStudio-v1.0.0-offline.html`** from the [Latest GitHub Release](https://github.com/aeioyu8/org-studio/releases/latest) and open it directly in Chrome, Edge, Safari, or Firefox.

### Option 2: Try Online
Open **[https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)**.

### Option 3: Local Development & Build

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install

npm run dev              # Start local dev server
npm test                 # Run Vitest unit suite
npm run build            # Build web bundle (dist/)
npm run build:singlefile # Build standalone offline HTML (dist-singlefile/index.html)
```

---

## Agent tools

[Use the CLI and MCP server](docs/AGENT.md) to create workspaces, analyze scenarios and validate resume batches. Join [Discussions](https://github.com/aeioyu8/org-studio/discussions) for questions and feedback.

## Roadmap & Community

- [x] Interactive Org Canvas with drag-and-drop reorganization, dual-hat/swap, succession, live diff & undo/redo
- [x] 8 country/sector rule-driven templates + custom JSON template import/export
- [x] Companion `org-resume-import` Skill (PDF / `.docx` / Markdown / TXT → JSON v2.0)
- [x] Single-file offline HTML release & GitHub Pages CI/CD
- [ ] High-resolution PNG / SVG org chart image export
- [ ] Matrix dotted-line reporting lines between units
- [ ] More community templates (Healthcare/Hospital, Law Firm, Consulting, Korean Chaebol, Startup)
- [ ] Additional UI locales (`ko`, `de`, `fr`, `es`)

Contributions are warmly welcome! Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) or open an issue using our structured templates. If OrgStudio helps your team, consider giving it a ⭐ on GitHub!

## License

[MIT](./LICENSE)
