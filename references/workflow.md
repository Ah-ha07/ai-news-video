# AI Product Video — Detailed Workflow

## Output Directory Structure

```
{PROJECT_DIR}/
├── package.json
├── tsconfig.json
├── remotion.config.ts
├── props.json                # Video data input
├── scripts/
│   └── multi_screenshot.py
├── public/
│   ├── news_01.mp3           # TTS audio
│   └── slides/               # Product screenshots
│       ├── slide_01_hero.png
│       ├── slide_02_product.png
│       └── slide_03_specs.png
├── src/                      # Remotion components
│   ├── index.tsx
│   ├── Root.tsx
│   └── AIProductVideo/
├── output/
│   ├── news_data.json
│   ├── news_01_script.json
│   ├── screenshots/
│   ├── audio/
│   │   ├── news_01.mp3
│   │   └── news_01_meta.json
│   ├── subtitles/
│   │   └── news_01.srt
│   └── video/
│       └── ai_product_YYYYMMDD.mp4
```

## Step-by-Step Commands

### 0. First-Time Setup
```bash
cp -r {SKILL_DIR}/assets/remotion-template {PROJECT_DIR}
cd {PROJECT_DIR} && npm install
export MINIMAX_API_KEY="sk-..."
mkdir -p output/{screenshots,audio,subtitles,video}
```

### 1. News Search
Use `WebSearch` to find today's hottest AI product news. Select top 3 candidates, verify URLs with `WebFetch`, pick the best one. Save to `output/news_data.json`.

### 2. Screenshots
```bash
python3 {SKILL_DIR}/scripts/multi_screenshot.py \
  "https://article-url" public/slides
```
- Viewport: 1080×1220 at 2x DPI (device_scale_factor=2)
- Captures at scroll positions: 0, 800, 1600, 2400, 3200px
- Removes cookie banners and nav bars automatically
- Select 3 best images for carousel (hero, lifestyle, specs)

### 3. Script Generation
Claude writes Chinese script matching:
- **Hook (25%)**: Punchy core data/comparison
- **Content (55%)**: What product does + why it matters
- **EndCard (15%)**: CTA

Word count by target duration:
- 30s → ~165 字
- 40s → ~220 字
- 60s → ~330 字

### 4. Script Review (max 3 retries)
- Verify all numbers match source article
- No fabricated claims
- Word count in target range
- Natural spoken Chinese flow

### 5. TTS Voiceover
```bash
MINIMAX_API_KEY="$KEY" python3 {SKILL_DIR}/scripts/tts_minimax.py \
  output/news_01_script.json output/audio/news_01.mp3 \
  male-qn-qingse output/subtitles/news_01.srt
```
- Model: `speech-2.8-hd`
- Audio: hex-encoded MP3, 32kHz, 128kbps, mono
- Built-in subtitle generation via `subtitle_enable=true`
- Fallback subtitle URL in `output/audio/news_01_meta.json`

### 6. Build props.json
```json
{
  "title": "MacBook Air M5",
  "hookText": "苹果M5来了！AI性能暴涨四倍",
  "coreData": "AI性能 4x↑ · 9.5x vs M1",
  "teamBadge": "Apple",
  "contentScript": "...",
  "endCardText": "关注我，追最新AI硬件动态",
  "brandName": "大舅AI日报",
  "audioFile": "news_01.mp3",
  "audioDurationMs": 31032,
  "screenshot": "news_01.png",
  "slides": ["slides/slide_01.png", "slides/slide_02.png", "slides/slide_03.png"],
  "subtitles": [
    { "start": 0, "end": 9.2, "text": "..." },
    { "start": 9.2, "end": 25.5, "text": "..." },
    { "start": 25.5, "end": 31.0, "text": "..." }
  ]
}
```
- `audioDurationMs`: from `output/audio/news_01_meta.json`
- `slides`: paths relative to `public/`
- `subtitles`: parse from SRT, times in seconds

### 7. Render
```bash
npx remotion render AIProductVideo \
  output/video/ai_product_$(date +%Y%m%d).mp4 \
  --props=./props.json
```
Preview: `npx remotion studio` → http://localhost:3000

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Screenshot fails | Non-fatal; ContentScene shows title text fallback |
| MiniMax 401 | Check `MINIMAX_API_KEY` |
| MiniMax quota | Check dashboard billing |
| SRT timestamps all 00:00:00 | MiniMax subtitle download failed; estimate from char proportions |
| Remotion render fails | `node --version` must be 18+; run `npm install` |
| Slides don't show | Ensure paths in `slides[]` are relative to `public/` |
| Subtitles overlap images | `SubtitleDisplay` uses bottom 220px; `ContentScene` reserves this area |
| Spring too bouncy | Adjust stiffness (100-140) and damping (18-22) in theme.ts |
