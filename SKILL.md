---
name: ai-product-video
description: >
  3:4 竖版 AI 产品新闻短视频自动化流水线。搜索当日最热 AI 产品新闻，
  截取多张产品图做卡片轮播，生成中文口播稿，MiniMax TTS 配音+字幕，
  Remotion 渲染输出 1080×1440 MP4。三段式结构：Hook(25%) / Content(55%) / EndCard(15%)。

  Trigger: "生成AI产品短视频", "AI产品新闻视频", "create AI product video",
  "今天AI产品新闻做成视频", "AI产品速报", or any request for short-form AI product news video.

  Required env: MINIMAX_API_KEY.
  Optional env: GOOGLE_API_KEY (avatar generation).
---

# AI Product Video Generator

Pipeline: **search** → **screenshot** → **script+review** → **TTS+subtitles** → **render**

For detailed workflow and troubleshooting, see `references/workflow.md`.

## Setup

```bash
export MINIMAX_API_KEY="sk-..."
cd {PROJECT_DIR} && npm install
```

Copy `assets/remotion-template/` as the project base, then run `npm install`.

## Pipeline Steps

### Step 1 — News Search & Selection
- `WebSearch` for today's hottest AI product news
- Pick top 3 → `WebFetch` to verify URLs → select hottest accessible one
- Extract key data: title, source, core metrics, price, availability

### Step 2 — Multi-Angle Screenshots
```bash
python3 {SKILL_DIR}/scripts/multi_screenshot.py \
  "https://article-url" public/slides
```
Captures 3-5 screenshots at different scroll positions (hero, product, specs, performance, price). Viewport 1080×1220 with 2x DPI. Bottom 220px reserved for subtitles.

### Step 3 — Write Script (Claude-generated)
Structure: **Hook 25% / Content 55% / EndCard 15%**

Word count targets:
| Duration | Words |
|----------|-------|
| 30s | ~165字 |
| 40s | ~220字 |
| 60s | ~330字 |

Output `news_01_script.json`:
```json
{
  "title": "Product Name",
  "hookText": "短标题",
  "coreData": "核心数据标签",
  "teamBadge": "Company",
  "script": "完整口播稿...",
  "endCardText": "CTA文案",
  "brandName": "大舅AI日报"
}
```

### Step 4 — Review Script (up to 3x)
Check: factual accuracy vs source, no fabricated numbers, word count in range.

### Step 5 — TTS + Subtitles
```bash
MINIMAX_API_KEY="$KEY" python3 {SKILL_DIR}/scripts/tts_minimax.py \
  output/news_01_script.json output/audio/news_01.mp3 \
  male-qn-qingse output/subtitles/news_01.srt
```

Voice options:
- `male-qn-qingse` — 青涩男声 (default)
- `Chinese (Mandarin)_Lyrical_Voice` — 抒情女声
- `Chinese (Mandarin)_HK_Flight_Attendant` — 港风空姐

MiniMax API returns **hex-encoded** audio (NOT base64). Model: `speech-2.8-hd`.

### Step 6 — Assemble props.json
Build `props.json` with all data. Copy audio + slides to `public/`. See `references/props-schema.md`.

### Step 7 — Render
```bash
npx remotion render AIProductVideo \
  output/video/ai_product_$(date +%Y%m%d).mp4 \
  --props=./props.json
```
Preview: `npx remotion studio`

## Video Spec

| Spec | Value |
|------|-------|
| Resolution | 1080×1440 (3:4) |
| FPS | 30 |
| Base color | `#08090c` |
| Primary | `#f59e0b` (warm orange) |
| Secondary | `#06b6d4` (cool cyan) |
| Forbidden | Blue-purple gradients, fluorescent, breathe scale, scanline, wipe |
| Spring | stiffness 100-140, damping 18-22 |
| Transitions | fade 15 frames with scene overlap |
| Entrance | spring staggered delay 10-15 frames |
| End | 25-frame reading pause + CTA |

Fonts: EN title `Oswald`, CN title `Noto Serif SC` 60px+ (Hook 80px), body `Noto Sans SC` 28px+.

Visual layers: noise 0.025 opacity, faint grid 80px, floating glow blur 80px. Key elements: `willChange: "transform"`.

## Remotion Components

```
src/AIProductVideo/
├── index.tsx           # Main: Sequence layout + Audio
├── types.ts            # Props interfaces
├── theme.ts            # Colors, fonts, spring configs
├── HookScene.tsx       # Badge top, title L-enter, data R-enter
├── ContentScene.tsx    # Multi-slide carousel + dot indicators
├── EndCardScene.tsx    # Avatar+halo, brand, 3 CTA buttons
├── NoiseOverlay.tsx    # Noise + grid + glow
├── ProgressBar.tsx     # Bottom bar synced to duration
└── SubtitleDisplay.tsx # Subtitles in bottom 220px zone
```
