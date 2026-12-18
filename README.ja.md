<div align="center">

# OrgStudio（グローバル対応 組織設計ボード）

**多国・多業態テンプレート対応のインタラクティブ組織設計ボード＆人材台帳（AI 履歴書取込 Skill 付属）**

[![オンラインデモ](https://img.shields.io/badge/オンラインデモ-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![CI & Deploy](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
![Templates](https://img.shields.io/badge/テンプレート-8種内蔵_+_カスタムJSON-6366f1)
![i18n](https://img.shields.io/badge/多言語-日本語_%7C_中文_%7C_EN-f59e0b)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[ライブデモを開く → https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)** 👈

<br/>

<img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio 組織設計ボード：KPIバー・人材リスト・ドラッグ＆ドロップ組織図・リアルタイム詳細編集パネル" width="100%" />

*KPI・中計定員・比率チェック、ドラッグ＆ドロップによる組織再編・任命・後継者計画、リアルタイム編集を 1 画面で完結。*

</div>

---

## 画面プレビュー

### 1. 8 種の国別・業態別ルール付きテンプレート（カスタム JSON 対応）

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="8種のグローバル組織テンプレート選択画面" width="96%" />
</p>

### 2. グローバル企業テンプレート＆双方向同期「人材台帳」

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="米国企業テンプレートの組織設計画面" width="100%" />
      <p align="center"><b>米国企業テンプレート</b><br/><sub>C-Suite / VP / Director / Squad · IC/管理複線 · 業務委託比率</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="組織図とリアルタイム同期する人材台帳テーブル" width="100%" />
      <p align="center"><b>双方向リアルタイム同期「人材台帳」</b><br/><sub>全文検索 · 自然順ソート · テンプレート固有項目 · ワンクリック組織図フォーカス</sub></p>
    </td>
  </tr>
</table>

### 3. 付属 AI Skill（`org-resume-import`）による履歴書取込

<p align="center">
  <img src="./docs/assets/resume-import.png" alt="AI 履歴書 JSON 取込プレビューダイアログ" width="84%" />
</p>

```mermaid
flowchart LR
  A["PDF / Word (.docx) / MD / TXT 履歴書"] --> B["org-resume-import Skill\n（JSON v2.0 抽出・検証）"]
  B --> C["OrgStudio 取込モーダル\n（プレビュー・重複検出・同姓同名警告）"]
  C --> D["左欄「配置待ち」プール"]
  D --> E["任意のポスト・組織へドラッグ\n（任命・兼任・入替・後継者）"]
```

---

## 内蔵 8 テンプレート一覧

| テンプレート ID | 対象地域・業態 | 階層体系 | 人員区分 | 固有項目・ルール診断 |
| :--- | :--- | :--- | :--- | :--- |
| 🏭 **`jp-enterprise`** | 日系企業・合弁 | 全社 → 部 → 課 → 係 → 組・班 | 事技員・技能員・派遣 | 中計定員、事技員比率、職能資格、定年・後継者アラート |
| 🗽 **`us-enterprise`** | 米国テック・企業 | Company → Org → Group → Squad | FTE・Contractor・Intern | IC/管理トラック、Job Level、コストセンター、管理スパン |
| 🏛️ **`cn-soe`** | 中国国有企業 | 集団 → 部室 → 処 → 科 → 班 | 管理幹部・正規職員・定員外 | 政治面貌、行政等級、専門職称、正規定員比率 |
| 🚀 **`cn-private`** | 中国民間・IT企業 | 本社 → BG → センター → 部門 → チーム | 研究開発・事業・コーポレート | P/M 等級、OKR、ストックオプション、コーポレート比率 |
| 🇪🇺 **`eu-enterprise`** | 欧州企業 | 執行役員会 → 事業部 → 拠点 → 労使協議会 → チーム | 無期雇用・有期契約・実習生 | 各国法人、労働協約等級、Works Council 独立枠 |
| 🌍 **`ngo`** | 国際 NGO・財団 | 理事会 → プログラム → 現地 → 管理 | 常勤・プロジェクト・ボランティア | 助成金原資、派遣区分、ボランティア比率上限 |
| 🎓 **`university`** | 大学・研究機関 | 大学 → 学部 → 学科 → 研究室 → 事務 | 教員・技術支援・事務職員 | 職位、テニュア区分、研究分野、事務職員比率 |
| ⚖️ **`government`** | 行政機関・官公庁 | 局 → 課 → 係 → 直属機関 | 行政職・外郭専門職・任期付 | 級・号俸、定員区分、任期、定年・任期付比率 |

---

## クイックスタート

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install

npm run dev              # ローカル開発サーバー起動
npm test                 # ユニットテスト実行
npm run build            # Web ビルド (dist/)
npm run build:singlefile # 単一ファイル版オフライン HTML ビルド (dist-singlefile/index.html)
```

- 付属 Skill：[`skills/org-resume-import/SKILL.md`](./skills/org-resume-import/SKILL.md)
- テンプレート仕様：[`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md)
- 履歴書 JSON 仕様：[`docs/RESUME_IMPORT_SCHEMA.md`](./docs/RESUME_IMPORT_SCHEMA.md)

## ライセンス

[MIT](./LICENSE)
