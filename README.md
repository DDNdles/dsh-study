<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-study" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node 24.22.3 / 26.13.1+" src="https://img.shields.io/badge/node-24.22.3%20%7C%2026.13.1+-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.0-rc.1" src="https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/db.js"><img alt="SQLite FTS5" src="https://img.shields.io/badge/sqlite-FTS5-3A7BE0?style=flat-square&labelColor=24292F&logo=sqlite&logoColor=white" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src=".github/assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <img alt="词元工坊" src=".github/assets/logo-tokenworks.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>词元工坊（TokenWorks）</strong>
</p>
<p>中文 · <a href=".github/i18n/README.en.md">English</a> · <a href=".github/i18n/README.ja.md">日本語</a> · <a href=".github/i18n/README.de.md">Deutsch</a> · <a href=".github/i18n/README.es.md">Español</a> · <a href=".github/i18n/README.fr.md">Français</a> · <a href=".github/i18n/README.pt.md">Português</a> · <a href=".github/i18n/README.ru.md">Русский</a></p>
<p>
  <a href="#双通道架构">01 双通道架构</a> &nbsp;&nbsp;
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  <a href="#模板与导出">03 模板与导出</a> &nbsp;&nbsp;
  <a href="#题库协议与示例">04 题库协议与示例</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 与 **词元工坊（TokenWorks）** 的**通用双通道刷题、错题复盘与试卷 / PPT 生成插件**。适配任意学科的本地私有题库、GitHub 仓库或 HTTP 题库源，支持零大模型一键点选直出，也支持通过 `/study` 斜杠指令与大模型深度协作（自然语言精准出卷、拍照/文字录错题、撰写针对性红字点评与讲评课件）。

<p align="center"><img src="docs/preview.zh.svg" width="640" alt="学习工作台示意图，左侧选课，右侧预览试卷" /></p>

> **数据与版权边界**：插件本身采用 [MIT License](LICENSE)，**不内置任何课程真题或题库数据**。所有题库均由用户在运行时按需接入或同步（默认暂预置一个公开示例源 [DDNdles/USTC-Question-Bank](https://github.com/DDNdles/USTC-Question-Bank)，同时随包附带最小自建题库模板 [examples/sample-bank/](examples/sample-bank/)），经 Schema 与 SHA-256 校验后存储于本机独立数据目录。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 双通道架构

| 通道 | 入口 | 大模型参与 | 典型场景 |
| --- | --- | --- | --- |
| **通道一：零模型直出工作台** | 左侧边栏「学习」面板 | **不参与** | 点选课程/知识点/题型/答案来源，一键生成并在线预览标准考试卷 PDF 与讲评 PPT；管理多源题库与 SM-2 错题本 |
| **通道二：大模型协作助手** | 对话输入框 `/study` | **深度协作** | 自然语言定制出卷、分析薄弱点、文字/截图录错题（草稿确认后入库）、为每道题撰写红字易错点评并导出 PDF / PPT |

- 两条通道共用同一套本地 SQLite FTS5 索引、SM-2 复习调度与 PDF / PPT 渲染引擎。
- `/study` 弹出快捷菜单（智能定制出卷、录入错题、错题复盘与巩固出卷、制作讲评 PPT、查看本地题库状态、打开「学习」工作台）。模型可以通过 6 个 `study_*` 原生工具执行学习任务。

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| DeepSeek Harness | `>=0.3.0-rc.1 <0.4.0-0` | 以 0.3.0-rc.1 为开发基线，词元工坊需提供同版宿主接口 |
| Node.js | `^24.22.3` 或 `>=26.13.1` | 使用内置 `node:sqlite`（含 FTS5），升级保留原数据库及题库目录 |
| 宿主组件 | Cordis 4.2.x、Schemastery 3.20.x、React 19.3.1 起的 19.x | 共享宿主 React，客户端不另带 React 副本 |
| XeLaTeX（可选 · 支持一键自动安装） | TeX Live / MiKTeX / 内置 TinyTeX | 启动自动检测本机与常见安装路径；若未安装，可在工作台点击「一键安装」自动部署轻量 TinyTeX 及中文/试卷宏包（约 70 MB，免管理员权限），也可降级导出可打印网页版（KaTeX） |

### 安装插件

支持以下三种安装方式：

1. **直接粘贴仓库地址（DeepSeek Harness Desktop）**：在客户端 **「插件 → 添加插件 → 安装第三方插件」** 中直接填入 `https://github.com/DDNdles/dsh-study`（仓库已内置预构建入口 `dist/host/index.js` 与 `dist/client.js`，无需本地编译即可直接启用）。
2. **下载 Release 预打包 `.tgz` 附件（推荐）**：前往 [Releases](https://github.com/DDNdles/dsh-study/releases) 下载附件中的 `dsh-study-<版本>.tgz`（注意：**不要**下载页面底部 GitHub 自动生成的 `Source code (zip/tar.gz)` 源码归档当 `.tgz` 包导入）。
3. **从源码自行构建**：

```bash
git clone https://github.com/DDNdles/dsh-study.git
cd dsh-study
npm ci
npm run verify
npm pack
```

**CLI 安装（DeepSeek Harness）**

```bash
dsh plugin --profile desktop add ./dsh-study-0.1.14.tgz
```

当前版本适配 DSH 0.3 预发布版。DSH 0.2.x 用户请从 Releases 页面继续使用对应旧版。

在源码目录执行 `npm run verify:profile -- --profile desktop --json` 可只读对比已安装版本、入口文件、插件配置、八语元数据和详情图文。`DSH_HOME` 默认为 `~/.dsh`。此检查不判断当前进程是否已加载插件。

**词元工坊安装**

在词元工坊左侧或设置中打开「插件管理」，选择本地安装下载或构建得到的 `dsh-study-<版本>.tgz`。也可在桌面端完全退出后通过命令行写入 `desktop` profile。

安装完成后，请从系统托盘**完全退出并重启客户端**：
1. 在左侧边栏打开 **「学习」 → 「题库管理」**，按需勾选课程同步到本地即可离线使用。
2. 若本机尚未安装 LaTeX，「快速出卷」面板会自动提示并支持点击 **「一键安装」** 部署轻量排版环境。
3. 在 **「快速出卷」** 直接点选课程、题量与模板一键生成并预览 PDF / PPT；或在对话中输入 `/study` 让大模型协作定制。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 模板与导出

PDF 由宿主内嵌查看器显示。若查看器空白，可切换到「网页版」或下载 PDF。讲评 PPT 使用清单与缩略图预览，下载的 PPTX 包含完整幻灯片。详情与示意图见[插件介绍](docs/DETAIL.zh.md)。

| 模板 ID | 格式 | 名称 | 特性说明 |
| --- | --- | --- | --- |
| `ustc-exam`（默认） | PDF | 高校标准考试卷（中科大版式） | 奇数页装订线、动态得分表、黑体解/证明、红色点评块；支持「题目后附解析」与「原题与答案分开」两种版式 |
| `gaokao` | PDF | 全国标准考试卷（高考版式） | 基于标准 `ctexart`（零第三方 `exam-zh` 依赖），卷头注意事项、大题赋分、连续编号；同样支持解析版与分开版 |
| `review-classic` | PPTX | 经典讲评 PPT | 16:9 宽屏，封面扁平多边形 + 内页流线型题目进度轨道与素雅底纹；默认保留可编辑原生文本层，仅数学公式使用 `mathjax-full` 高清矢量混排（亦提供 `rasterizeText` 可选开关）；长解析自动分页不截断 |

- **自定义模板扩展**：可在本地数据目录 `~/.dsh/dsh-study/templates/{pdf,ppt}/<template_id>/` 放入 `template.json`（及 `.tex` 模板）扩展自定义版式，无需改动插件源码。
- **演讲者备注**：导出 PPTX 时自动将题目出处、知识点、难度、答案来源与完整解析写入 Speaker Notes，保持幻灯片页面干净克制。

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 题库协议与示例

插件采用开放的结构化题库协议 v1.0（JSON Schema 见 [schemas/](schemas/)），适用于大学各学科、中学、考研或个人笔记等任意题库。同步任意题库源时均执行 Schema 与 SHA-256 完整性校验，支持四种接入方式：

- **本地目录**（离线导入个人或团队私有题库）
- **HTTP Manifest**（静态站点 / GitLab Raw / 对象存储托管，当前默认预置国内直连的 [USTC GitLab 镜像](https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank)）
- **GitHub 仓库**（同时预置公开示例源 [DDNdles/USTC-Question-Bank](https://github.com/DDNdles/USTC-Question-Bank)，支持自由增删与配置加速镜像）
- **Git 仓库**

### 自建题库示例模板

插件内置了一套最小原创示例题库 [examples/sample-bank/](examples/sample-bank/)（1 门示例课程 `DEMO101`，含单选、填空、解答各 1 题与 2 级知识点树），可直接用于离线体验或复制改造：

```bash
# 修改 courses/<课号>/questions.jsonl 或 taxonomy.json 后，一键刷新统计与 SHA-256
cd examples/sample-bank
node refresh-manifest.mjs
```

随后在 DSH「题库管理 → 添加题库源 → 本地目录」中填入该目录路径即可同步。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-study/
├── src/
│   ├── client.js                 # DSH 前端工作台（快速出卷 / 题库与错题 / 题库管理）、/study 菜单与错题草稿抽屉
│   └── host/
│       ├── index.js              # 插件入口、RPC 路由与只读预览接口
│       ├── db.js                 # SQLite + FTS5 数据层
│       ├── sources.js            # 多源拉取、Schema 校验与 SHA-256 增量同步
│       ├── mistakes.js           # 错题本、草稿确认门控与 SM-2 复习调度
│       ├── feedback.js           # 题目纠错反馈（本地留档 + 预填 GitLab/GitHub Issue + 可选 Webhook 直推）
│       ├── papers.js             # 条件组卷、自定义挑题、分值/顺序调整与点评更新
│       ├── latex-env.js          # XeLaTeX 多路径自动检测与轻量 TinyTeX 一键安装
│       ├── render.js             # XeLaTeX PDF / 可打印 HTML / PPTX + MathJax 矢量混排引擎
│       └── tools.js              # 6 个精简 study_* 原生大模型工具
├── templates/
│   ├── pdf/{ustc-exam,gaokao}/   # 内置 PDF 试卷 LaTeX 模板
│   └── ppt/review-classic/       # 内置讲评 PPT 模板、素雅底图、极简图标与 OFL 静态字体
├── schemas/                      # manifest / meta / taxonomy / question v1.0 JSON Schema
├── examples/sample-bank/         # 自建题库最小原创模板与 SHA-256 刷新脚本
├── scripts/build.mjs             # esbuild 打包脚本
└── tests/core.test.js            # 端到端核心单测（同步、校验、跨源检测、中文搜索、题目反馈、文件交付、大题清洗、错题、组卷、LaTeX 检测、PDF/PPT 文本层渲染、6 工具集成）
```

<details>
<summary>展开查看 6 个内置大模型工具（study_*）一览</summary>

| 工具名 | 作用 |
| --- | --- |
| `study_bank` | 查看题库源/课程/模板/LaTeX 环境（`status`）、查知识点树（`taxonomy`）、同步课程（`sync`）、添加题库源（`add_source`）、安装轻量 TinyTeX（`install_latex`） |
| `study_search` | 按关键词/课程/知识点/题型/难度/年份检索题库，或按 `source_id + question_id` 读取单题详情 |
| `study_mistake` | 错题本列表（`list`）、标记已有题（`mark`）、一步录入新错题（`add`）、复习打卡（`review`）、删除（`delete`） |
| `study_paper` | 条件/蓝图组卷（`assemble`）、错题巩固组卷（`assemble_mistakes`）、自定义选题（`assemble_custom`）、查卷（`get`/`list`）、调分顺序（`update_items`）、批量点评（`update_comments`）、添加 AI 变式（`add_variant`） |
| `study_export` | 导出 PDF（`ustc-exam` / `gaokao`）或讲评 PPTX（`review-classic`，默认保留可编辑文本层），自动保存到工作区并挂载可点击文件卡片 |
| `study_feedback` | 提交题目纠错反馈并生成预填 Issue 链接或直推提交 |

</details>
