# AI Product Video Skill

> Claude Code Skill: 一键生成 3:4 竖版 AI 产品新闻短视频

## 这是什么？

这是一个 [Claude Code](https://claude.com/claude-code) 的 Skill（技能插件），能够自动化生成 AI 产品新闻短视频。只需一句话指令，Claude 会自动完成从新闻搜索到视频渲染的全流程。

**输出示例：** 1080×1440 竖版短视频，适合发布到小红书、抖音等平台。

## 运用方法

### 1. 安装 Skill

将本仓库克隆到 Claude Code 的 skills 目录：

```bash
git clone https://github.com/Ah-ha07/ai-news-video.git \
  ~/.claude/skills/ai-product-video
```

### 2. 配置环境变量

```bash
# 必须：MiniMax TTS 配音（在 https://platform.minimaxi.com 获取）
export MINIMAX_API_KEY="sk-..."

# 可选：Google Gemini 图片生成
export GOOGLE_API_KEY="..."
```

### 3. 安装依赖

```bash
# Python 依赖（截图 + TTS）
pip install playwright requests
playwright install chromium

# Node 依赖会在首次运行时自动安装
```

### 4. 触发 Skill

在 Claude Code 中输入以下任意指令：

```
/ai-product-video
生成AI产品短视频
AI产品新闻做成视频
create AI product video
今天AI产品新闻视频
AI产品速报视频
```

### 5. 自定义参数

可以在指令中附加自定义要求：

```
/ai-product-video 品牌名改为 Acemode，语速每分钟260字
/ai-product-video 用抒情女声配音
/ai-product-video 做一个关于 GPT-5.4 的视频，时长30秒
```

## 运用逻辑（Pipeline）

整个流程分为 **7 个步骤**，前 5 步产出素材，后 2 步组装渲染：

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  1. 新闻搜索  │────→│  2. 多角度截图 │────→│  3. 撰写文案  │
│  WebSearch   │     │  Playwright  │     │  Claude AI   │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  6. 组装数据  │←────│  5. TTS配音   │←────│  4. 文案审核  │
│  props.json  │     │  MiniMax API │     │  最多3轮     │
└──────┬──────┘     └─────────────┘     └─────────────┘
       │
       ▼
┌─────────────┐
│  7. 视频渲染  │──→  output/video/*.mp4
│  Remotion    │
└─────────────┘
```

### Step 1 — 新闻搜索 & 选题

Claude 使用 WebSearch 搜索当日最热 AI 产品新闻，筛选 Top 3 候选，通过 WebFetch 验证 URL 可达性，选出最具传播价值的一条，提取产品名、公司、核心数据等关键信息。

### Step 2 — 多角度截图

使用 Playwright 在新闻页面不同滚动位置截取 3-5 张高清产品图（hero 大图、产品细节、性能参数等）。视口 1080×1220，2 倍 DPI，底部预留 220px 给字幕区。

```bash
python3 scripts/multi_screenshot.py "https://article-url" public/slides
```

### Step 3 — 撰写文案

Claude 按照三段式结构撰写中文口播稿：

| 段落 | 占比 | 作用 |
|------|------|------|
| **Hook** | 25% | 抓眼球的核心数据/对比，让人停下来 |
| **Content** | 55% | 产品做了什么 + 为什么重要 |
| **EndCard** | 15% | CTA 引导关注/互动 |

默认语速 ~330 字/分钟，可自定义（如 260 字/分钟）。

### Step 4 — 文案审核（最多 3 轮）

逐项核查：数据与原文一致、无捏造数字、字数在目标范围、读起来自然流畅。不通过则重写。

### Step 5 — TTS 配音 + 字幕

调用 MiniMax `speech-2.8-hd` 模型生成配音 MP3，同时输出 SRT 字幕文件。

可选音色：
| Voice ID | 描述 | 适用场景 |
|----------|------|----------|
| `male-qn-qingse` | 青涩男声 | 科技新闻（默认） |
| `Chinese (Mandarin)_Lyrical_Voice` | 抒情女声 | 产品评测 |
| `Chinese (Mandarin)_HK_Flight_Attendant` | 港风空姐 | 品牌宣传 |

支持 `speed` 参数调整语速（默认 1.0，范围 0.5-2.0）。

### Step 6 — 组装 props.json

将截图路径、音频文件、字幕时间轴、文案数据汇总为 Remotion 可读取的 `props.json`，复制资源文件到 `public/` 目录。

### Step 7 — Remotion 渲染

```bash
npx remotion render AIProductVideo output/video/ai_product_$(date +%Y%m%d).mp4 --props=./props.json
```

输出 1080×1440 30fps H.264 MP4 视频。

## 视频三段式结构

```
┌──────────────────┐
│    NVIDIA         │  ← teamBadge
│                   │
│  英伟达出手了！    │  ← hookText (80px, spring 从左入)
│  AI Agent安全难    │
│  题终于有解        │
│                   │
│  开源·硬件无关·安全 │  ← coreData (从右入)
│                   │
│  ▓▓▓▓▓░░░░░░░░░  │  ← ProgressBar
├──────────────────┤
│  HookScene (25%) │
╞══════════════════╡
│  ┌──────────┐    │
│  │ 产品截图  │    │  ← slides 轮播
│  │          │    │
│  └──────────┘    │
│    ● ○ ○         │  ← dot indicators
│                   │
│  字幕文字显示区    │  ← SubtitleDisplay (底部220px)
│  ▓▓▓▓▓▓▓▓░░░░░  │
├──────────────────┤
│ ContentScene(55%)│
╞══════════════════╡
│      (头像)       │  ← 旋转光环
│    Acemode        │  ← brandName
│  关注追最前沿动态  │  ← endCardText
│  👍点赞 🔄转发 ➕关注│ ← CTA 按钮
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├──────────────────┤
│ EndCardScene(15%)│
└──────────────────┘
```

## 视频规格

| 参数 | 值 |
|------|-----|
| 分辨率 | 1080×1440 (3:4 竖版) |
| 帧率 | 30fps |
| 编码 | H.264 MP4 |
| 基底色 | `#08090c` (近黑) |
| 主色 | `#f59e0b` (暖橙) |
| 辅色 | `#06b6d4` (冷青) |
| 动画 | Spring stiffness 100-140, damping 18-22 |
| 转场 | fade 15 帧 |
| 噪点 | opacity 0.025 + 网格 + 光晕 |

## 项目文件结构

```
ai-product-video/
├── SKILL.md                    # Claude Code Skill 定义文件
├── README.md                   # 本文件
├── scripts/
│   ├── multi_screenshot.py     # Playwright 多位置截图
│   └── tts_minimax.py          # MiniMax TTS 配音脚本
├── references/
│   └── workflow.md             # 详细工作流 & 故障排除
└── assets/
    └── remotion-template/      # Remotion 项目模板
        ├── package.json
        ├── tsconfig.json
        ├── remotion.config.ts
        ├── props.json          # 示例 props
        ├── public/             # 静态资源目录
        └── src/
            ├── index.tsx
            ├── Root.tsx
            └── AIProductVideo/
                ├── index.tsx         # 主组件
                ├── types.ts          # 类型定义
                ├── theme.ts          # 设计系统常量
                ├── HookScene.tsx     # Hook 场景
                ├── ContentScene.tsx  # 内容轮播场景
                ├── EndCardScene.tsx  # 结尾品牌场景
                ├── NoiseOverlay.tsx  # 视觉叠加层
                ├── ProgressBar.tsx   # 进度条
                └── SubtitleDisplay.tsx # 字幕组件
```

## 故障排除

| 问题 | 解决方案 |
|------|----------|
| 截图失败 | 非致命，ContentScene 会显示标题文字兜底 |
| MiniMax 401 | 检查 `MINIMAX_API_KEY` 是否正确 |
| 字幕时间戳全为 0 | MiniMax 字幕下载失败，自动按字数比例估算 |
| Remotion 渲染失败 | Node.js 版本需 18+，运行 `npm install` |
| 截图不显示 | 确保 `slides[]` 路径相对于 `public/` |

## License

MIT
