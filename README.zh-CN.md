<div align="center">

# OrgStudio（多国多机构组织设计台）

**支持多国多类型机构模板的交互式组织架构设计看板与人才档案库，配套 AI 简历导入 Skill**

[![在线演示](https://img.shields.io/badge/在线演示-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![自动构建](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![MIT 协议](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
![机构模板](https://img.shields.io/badge/内置模板-8_套全球机构_+_自定义JSON-6366f1)
![多语言](https://img.shields.io/badge/多语言-中文_%7C_EN_%7C_日本語-f59e0b)
![离线可用](https://img.shields.io/badge/离线部署-单文件HTML即开即用-0ea5e9)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[立即体验在线看板 → https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)** 👈

<br/>

<img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio 交互式组织设计画布：顶部 KPI 预警栏、左侧人才池、拖拽式组织架构树、右侧全字段实时编辑器" width="100%" />

*一站式组织设计工作台：顶部实时 KPI 与编制/比例红绿灯预警、左侧待安排人才池、中间可缩放拖拽的组织架构树、右侧全字段实时同步编辑器。*

</div>

---

## 看板界面实景一览

### 1. 8 套全球多国/多类型深度规则模板（支持自定义 JSON 导入导出）

不同国家与机构拥有完全不同的层级、职级、编制口径与合规字段。点击顶部「机构模板」即可一键切换，也可导出/修改并导入专属 JSON 模板。

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="OrgStudio 机构模板中心：内置日企、美企、中国国企、中国民企、欧企、NGO、高校、政府 8 套模板" width="96%" />
</p>

### 2. 跨国企业模板切换 & 双向同步人才档案库

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="美国企业模板实景：C-Suite/VP/Director/Squad 层级与 HC Plan / 外包比例监控" width="100%" />
      <p align="center"><b>美国企业模板实景</b><br/><sub>C-Suite / VP / Director / Squad · IC 与管理双通道 · HC 预算与 Contractor 占比</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="人才档案库：全字段搜索、自然排序、模板专属字段与一键定位至组织图" width="100%" />
      <p align="center"><b>双向实时同步的人才档案库</b><br/><sub>全字段搜索 · 表头自然排序 · 模板专属列动态展示 · 编辑实时同步至组织图</sub></p>
    </td>
  </tr>
</table>

### 3. 配套 AI 简历导入 Skill：把任意简历一键变成看板候选人

使用内置的 **`org-resume-import`** Skill 解析 PDF / Word (`.docx`) / Markdown / TXT 简历 → 网页端拖入 JSON 预览（自动检测工号重复与同名提醒）→ 一键导入左侧「待安排」人才池并直接拖入任意岗位。

<p align="center">
  <img src="./docs/assets/resume-import.png" alt="AI 简历 JSON 导入预览弹窗：展示 v2.0 校验、新增与同名提醒标签" width="84%" />
</p>

```mermaid
flowchart LR
  A["PDF / Word (.docx) / MD / TXT 简历"] --> B["org-resume-import Skill\n（提取并校验 JSON v2.0）"]
  B --> C["OrgStudio 导入弹窗\n（预览 · 工号去重 · 同名提醒）"]
  C --> D["左侧「待安排」人才池"]
  D --> E["拖拽至任意岗位或机构\n（任命 · 兼任 · 互换 · 继任者）"]
```

---

## 内置 8 套机构模板对比

| 模板 ID | 适用机构 / 地区 | 层级体系 | 人员分类口径 | 专属字段与内置诊断规则 |
| :--- | :--- | :--- | :--- | :--- |
| 🏭 **`jp-enterprise`** | 日系企业 / 日资合资 | 全社 → 部 → 科 → 系 → 组/班 | 事技员 · 技能员 · 派遣 | 中计编制、事技员比例上限、职能资格、临退与继任预警 |
| 🗽 **`us-enterprise`** | 美国企业 / 科技公司 | Company → Org → Group → Squad | FTE · Contractor · Intern | IC/管理通道、Job Level、成本中心、外包占比与管理幅度 |
| 🏛️ **`cn-soe`** | 中国国有企业 / 央企 | 集团 → 部室 → 处室 → 科室 → 班组 | 在编干部 · 在编职工 · 编外 | 政治面貌、行政级别、专业职称、三定编制与编外占比 |
| 🚀 **`cn-private`** | 中国民营 / 互联网企业 | 总办 → BG → 中心 → 部门 → 小组 | 产研技术 · 业务增长 · 中后台 | P/M 职级、核心 OKR、期权激励、中后台职能占比 |
| 🇪🇺 **`eu-enterprise`** | 欧洲跨国企业 | 执行董事会 → 事业部 → 区域中心 → 职工委员会 → 团队 | 无固定期限 · 定期合同 · 学徒 | 法人国别、集体协议薪级、Works Council 独立单元 |
| 🌍 **`ngo`** | NGO / 公益基金会 | 理事会 → 项目部 → 外勤站 → 运营合规 | 全职 · 项目资助 · 志愿者 | 资助资金来源 (Grant)、派驻状态、志愿者占比上限 |
| 🎓 **`university`** | 高校 / 科研院所 | 校级 → 学院 → 学系 → 实验室 → 行政处室 | 专任教师 · 教辅实验 · 行政 | 专业职称、终身/准聘制、研究方向、行政人员占比 |
| ⚖️ **`government`** | 政府机关 / 公共部门 | 机关 → 处室 → 科室 → 直属事业单位 | 行政编 · 事业编 · 聘用制 | 职务职级、编制类别、任期起止、临退与聘用占比 |

> 自定义模板规范请查阅 [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md)，支持在界面中直接导出任意模板并导入自定义 JSON。

---

## 核心特性

- **交互式组织设计画布**：滚轮缩放、空白平移、拖拽卡片调整隶属或合并机构（带确认框）、拖拽人员任命/调入/指定继任者，操作后提示条支持一键切换「兼任」「互换」「兼职」或撤销（`Ctrl+Z` / `Ctrl+Y`）。
- **多方案推演与基线对比**：保留只读基线方案，修改基线时自动派生新方案；实时显示人数增减、机构变动、人员任免明细与组织规则诊断。
- **全字段编辑与双向实时同步**：机构属性与人员完整档案（头像上传、工作经历时间线、证书奖惩、模板专属字段）在组织图右侧与人才档案库均可直接编辑、即时同步，彻底杜绝输入框失焦或不可编辑问题。
- **纯前端离线优先**：无需后端数据库，所有数据安全保存在本机浏览器，支持一键打包 **单文件离线 HTML**（适合内网/保密场景）。
- **专业级导出能力**：可打印/转 PDF 组织起案书（HTML）、组织调整清单（CSV/Excel）、人才档案表（CSV/Excel）、完整工作区备份（JSON）及标准系统对接数据（JSON）。

---

## 快速开始

### 方式一：在线直接体验（零部署）
访问 **[https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)** 即可使用。

### 方式二：下载单文件离线 HTML
前往 [GitHub Actions 构建记录](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml) 下载最新 `orgstudio-offline-singlefile` 压缩包（或在本地执行 `npm run build:singlefile`），双击 `index.html` 即可完全离线运行。

### 方式三：本地开发与构建

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install

npm run dev              # 启动本地开发服务
npm test                 # 运行单元测试
npm run build            # 构建 Web 静态站点 (dist/)
npm run build:singlefile # 打包离线单文件 HTML (dist-singlefile/index.html)
```

---

## 配套简历导入 Skill 使用指南

Skill 位于 [`skills/org-resume-import/SKILL.md`](./skills/org-resume-import/SKILL.md)，内置零第三方依赖的 Python 提取校验脚本 [`extract_and_validate.py`](./skills/org-resume-import/scripts/extract_and_validate.py)。

1. 将 `skills/org-resume-import/` 复制到你的 AI Agent Skill 目录（如 `~/.gemini/config/skills/org-resume-import/`）。
2. 对 AI 直接说：
   > “请用 `org-resume-import` 把 `./resumes/` 文件夹里的简历转换为 OrgStudio JSON（目标模板：中国民企）。”
3. 在 OrgStudio 顶部点击 **「简历导入」**，拖入生成的 `.json` 文件，核对预览与去重提醒后确认导入即可。

数据格式详见 [`docs/RESUME_IMPORT_SCHEMA.md`](./docs/RESUME_IMPORT_SCHEMA.md)（同时兼容 `v2.0` 与旧版 `v1.0`）。

---

## 开源协议

[MIT](./LICENSE)
