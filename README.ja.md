<div align="center">

# OrgStudio（グローバル対応 組織設計ボード）

**多国・多業態テンプレート対応のインタラクティブ組織設計ボード＆人材台帳（AI 履歴書取込 Skill 付属）**

[![オンラインデモ](https://img.shields.io/badge/オンラインデモ-今すぐ試す-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![オフラインHTMLダウンロード](https://img.shields.io/badge/ダウンロード-オフラインHTML_v1.0.0-10b981?style=for-the-badge&logo=html5)](https://github.com/aeioyu8/org-studio/releases/latest)
[![CI & Deploy](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![MIT License](https://img.shields.io/badge/License-MIT-6366f1.svg)](./LICENSE)
![Templates](https://img.shields.io/badge/テンプレート-8種内蔵_+_カスタムJSON-0ea5e9)
![i18n](https://img.shields.io/badge/多言語-日本語_%7C_中文_%7C_EN-f59e0b)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[ライブデモを開く](https://aeioyu8.github.io/org-studio/)** &nbsp;·&nbsp; 💾 **[単一オフライン HTML をダウンロード（ダブルクリックで即起動）](https://github.com/aeioyu8/org-studio/releases/latest)**

<br/>

<img src="./docs/assets/demo-drag-drop.gif" alt="OrgStudio ドラッグ＆ドロップ操作デモ：配置待ちからの配属・欠員補充・組織再編・リアルタイム差分・ダークモード切替" width="100%" />

*配置待ちからのドラッグ配属 → 欠員ポスト補充（兼任・入替・元に戻すトースト付）→ 組織カードドラッグによる階層再編 → リアルタイム差分確認 → ダークモード切替。*

</div>

---

## 画面プレビュー

<p align="center">
  <img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio 組織設計ボード全体画面" width="100%" />
</p>

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="8種のグローバル組織テンプレート選択画面" width="96%" />
</p>

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="米国企業テンプレート" width="100%" />
      <p align="center"><b>米国企業テンプレート</b><br/><sub>C-Suite / VP / Director / Squad · IC/管理複線 · 業務委託比率</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/dark-mode-diff.png" alt="ダークモード＆リアルタイム差分比較" width="100%" />
      <p align="center"><b>ダークモード＆リアルタイム差分比較</b><br/><sub>基準案からの自動フォーク · 組織・異動明細 · Undo/Redo</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="人材台帳テーブル" width="100%" />
      <p align="center"><b>双方向同期「人材台帳」</b><br/><sub>全文検索 · 自然順ソート · テンプレート固有項目</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/resume-import.png" alt="AI 履歴書 JSON 取込プレビュー" width="100%" />
      <p align="center"><b>AI 履歴書 JSON 取込プレビュー</b><br/><sub>v2.0/v1.0 対応 · 重複IDスキップ · 同姓同名アラート</sub></p>
    </td>
  </tr>
</table>

---

## ダウンロード即利用 & クイックスタート

- **オフライン版（インストール不要）**：[Latest Release](https://github.com/aeioyu8/org-studio/releases/latest) から `OrgStudio-v1.0.0-offline.html` をダウンロードし、ブラウザで開くだけで社内ネットワークでも完全オフライン動作します。
- **付属 AI Skill**：[`skills/org-resume-import/SKILL.md`](./skills/org-resume-import/SKILL.md)（[Releases](https://github.com/aeioyu8/org-studio/releases/latest) から zip ダウンロード可能）

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install
npm run dev              # 開発サーバー起動
npm test                 # ユニットテスト
npm run build:singlefile # 単一オフライン HTML ビルド
```

## エージェント向けツール

[CLI と MCP サーバー](docs/AGENT.md) でワークスペースの作成、組織案の分析、履歴書データの検証ができます。ご質問は [Discussions](https://github.com/aeioyu8/org-studio/discussions) へどうぞ。

## ライセンス

[MIT](./LICENSE)
