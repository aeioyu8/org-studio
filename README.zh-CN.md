<div align="center">

# OrgStudio（多国多机构组织设计台）

**支持多国多类型机构模板的交互式组织架构设计看板与人才档案库，配套 AI 简历导入 Skill**

[![在线演示](https://img.shields.io/badge/在线演示-立即体验-2563eb?style=for-the-badge&logo=github)](https://aeioyu8.github.io/org-studio/)
[![下载离线单文件](https://img.shields.io/badge/下载即用-离线HTML_v1.0.0-10b981?style=for-the-badge&logo=html5)](https://github.com/aeioyu8/org-studio/releases/latest)
[![自动构建](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/aeioyu8/org-studio/actions/workflows/deploy.yml)
[![MIT 协议](https://img.shields.io/badge/License-MIT-6366f1.svg)](./LICENSE)
![机构模板](https://img.shields.io/badge/内置模板-8_套全球机构_+_自定义JSON-0ea5e9)
![多语言](https://img.shields.io/badge/多语言-中文_%7C_EN_%7C_日本語-f59e0b)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [日本語](./README.ja.md)

<br/>

👉 **[打开在线演示看板](https://aeioyu8.github.io/org-studio/)** &nbsp;·&nbsp; 💾 **[下载离线单文件 HTML（双击即用，无需联网）](https://github.com/aeioyu8/org-studio/releases/latest)**

<br/>

<img src="./docs/assets/demo-drag-drop.gif" alt="OrgStudio 拖拽交互全流程动图：拖拽人员调入、填补空缺与兼任/撤销、拖拽机构重组层级、实时 Diff 与深色模式" width="100%" />

*真实交互演示：从「待安排」人才池拖拽调入部门 → 拖拽填补空缺岗位（弹出「改为兼任 / 互换 / 撤销」快捷条）→ 拖拽卡片重组汇报层级 → 实时对比方案差异 → 一键切换深色模式。*

</div>

---

## 为什么选择 OrgStudio？

| 🔒 100% 本地隐私 · 下载即用 | 🌍 8 套多国多行业深度规则模板 | 🤖 AI 原生简历导入工作流 |
| :--- | :--- | :--- |
| **零后端、零云端上传。** 前往 Releases 下载 `OrgStudio-v1.0.0-offline.html`（约 420 KB），在保密内网电脑上双击即可离线推演。 | 不是千篇一律的空壳图表：每套模板独立定义**层级、职级、人员分类口径、专属字段、编制/比例红线与诊断规则**。 | 配套 **`org-resume-import`** Skill，一键把 PDF / Word / Markdown 简历文件夹转成标准 JSON，拖入网页即可排兵布阵。 |

---

## 看板界面实景一览

### 1. 组织设计主画布（KPI 编制/比例红绿灯 · 人才池 · 拖拽架构树 · 全字段实时编辑器）

<p align="center">
  <img src="./docs/assets/hero-org-canvas.png" alt="OrgStudio 组织设计主画布实景" width="100%" />
</p>

### 2. 8 套全球机构模板中心（支持导出修改与导入自定义 JSON 模板）

<p align="center">
  <img src="./docs/assets/template-hub.png" alt="OrgStudio 8 套全球多国多类型机构模板中心" width="96%" />
</p>

### 3. 跨国模板、深色模式 Diff、人才档案库与 AI 简历导入

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/us-enterprise-board.png" alt="美国企业模板实景" width="100%" />
      <p align="center"><b>美国企业模板实景</b><br/><sub>C-Suite / VP / Director / Squad · IC 与管理双通道 · Contractor 占比</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/dark-mode-diff.png" alt="自适应深色模式与实时方案 Diff 对比" width="100%" />
      <p align="center"><b>深色模式 & 实时方案 Diff 对比</b><br/><sub>只读基线自动派生 · 机构与人员变动明细 · 随时撤销重做</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/talent-directory.png" alt="双向实时同步的人才档案库" width="100%" />
      <p align="center"><b>双向实时同步的人才档案库</b><br/><sub>全字段搜索 · 自然排序 · 动态展示模板专属列 · 一键定位组织图</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/resume-import.png" alt="AI 简历 JSON 导入校验预览弹窗" width="100%" />
      <p align="center"><b>AI 简历 JSON 导入与去重预览</b><br/><sub>兼容 v2.0 / v1.0 · 工号重复跳过 · 同名自动提醒</sub></p>
    </td>
  </tr>
</table>

---

## 配套 AI 简历导入 Skill 工作流

```mermaid
flowchart LR
  A["PDF / Word (.docx) / MD / TXT 简历"] --> B["org-resume-import Skill\n（提取并校验 JSON v2.0）"]
  B --> C["OrgStudio 导入弹窗\n（预览 · 工号去重 · 同名提醒）"]
  C --> D["左侧「待安排」人才池"]
  D --> E["拖拽至任意岗位或机构\n（任命 · 兼任 · 互换 · 继任者）"]
```

1. 从仓库 [`skills/org-resume-import/`](./skills/org-resume-import/SKILL.md) 复制（或从 [Releases](https://github.com/aeioyu8/org-studio/releases/latest) 下载 `org-resume-import-skill-v1.0.0.zip`）到你的 AI Agent Skill 目录（如 `~/.gemini/config/skills/org-resume-import/`）。
2. 直接对 AI 说：*“请用 `org-resume-import` 把 `./resumes/` 里的简历转换成 OrgStudio JSON（目标模板：中国民企）。”*
3. 在 OrgStudio 顶部点击 **「简历导入」**，拖入 `.json` 文件预览确认即可。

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

> 自定义模板详见 [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md)，也欢迎通过 [模板征集 Issue](https://github.com/aeioyu8/org-studio/issues/new?template=new-template.yml) 提交新行业模板！

---

## 快速开始

### 方式一：下载即用（强烈推荐 · 100% 离线）
前往 [GitHub Latest Release](https://github.com/aeioyu8/org-studio/releases/latest) 下载 **`OrgStudio-v1.0.0-offline.html`**，双击用浏览器打开即可离线使用。

### 方式二：在线直接体验
访问 **[https://aeioyu8.github.io/org-studio/](https://aeioyu8.github.io/org-studio/)**。

### 方式三：本地源码开发与打包

```bash
git clone https://github.com/aeioyu8/org-studio.git
cd org-studio
npm install

npm run dev              # 启动本地开发服务
npm test                 # 运行单元测试
npm run build            # 构建 Web 静态站点 (dist/)
npm run build:singlefile # 打包单文件离线 HTML (dist-singlefile/index.html)
```

---

## Agent 工具

通过 [CLI 和 MCP 服务](docs/AGENT.md) 创建工作区、分析组织方案、校验简历批次。欢迎在 [Discussions](https://github.com/aeioyu8/org-studio/discussions) 提问或反馈。

## 路线图 & 欢迎共建

- [x] 交互式拖拽画布、兼任/互换/继任者、实时 Diff、规则诊断与撤销重做
- [x] 8 套多国多行业深度规则模板 + 自定义 JSON 模板
- [x] 配套 `org-resume-import` Skill（PDF / `.docx` / MD / TXT → JSON v2.0）
- [x] 单文件离线 HTML Release 与 GitHub Pages 自动部署
- [ ] 高清 PNG / SVG 组织架构图一键导出
- [ ] 矩阵式虚线汇报关系（Dotted-Line Reporting）
- [ ] 更多社区行业模板（医院医疗、律所、咨询矩阵、韩企、初创公司）
- [ ] 更多界面语言包（韩语、德语、法语、西语）

欢迎阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md) 参与共建；如果 OrgStudio 帮到了你，欢迎点亮右上角 ⭐ Star！

## 开源协议

[MIT](./LICENSE)
