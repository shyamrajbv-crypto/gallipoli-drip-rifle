#!/usr/bin/env bash
set -euo pipefail

# Google Colab runner for "The Tin Cans That Saved 80,000 Men"
# MODE=preview (default): renders 18 key stills + preview_sheet.jpg for review
# MODE=final: renders full 1080x1920 30fps MP4 with mixed audio

MODE="${MODE:-preview}"
echo "=== Gallipoli Drip Rifle | Colab Runner (MODE=$MODE) ==="

# 1. System dependencies (Node 20, pnpm, Chrome/WebGL libs, ffmpeg)
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - >/dev/null
  sudo apt-get install -y nodejs >/dev/null
fi
if ! command -v pnpm >/dev/null 2>&1; then
  npm install -g pnpm >/dev/null
fi
sudo apt-get update -qq && sudo apt-get install -y -qq \
  ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \
  libgbm1 libasound2t64 libpango-1.0-0 libcairo2 >/dev/null 2>&1 || true

# 2. Install JS dependencies
pnpm config set dangerously-allow-all-builds true >/dev/null 2>&1 || true
pnpm install --no-frozen-lockfile

# 3. Build mixed audio track (-14 LUFS)
python3 tools/mix.py

# 4. Run geometry & overlap checks
node tools/run-ts.mjs tools/cam_check.ts
node tools/run-ts.mjs tools/overlap_check.ts

# 5. Bundle once
mkdir -p out/stills
BUNDLE_DIR="out/bundle"
npx remotion bundle src/index.ts --out-dir="$BUNDLE_DIR"

# Detect best GL renderer (angle if GPU/Vulkan present, else swiftshader)
GL_FLAG="--gl=angle"
if ! nvidia-smi >/dev/null 2>&1; then
  GL_FLAG="--gl=swiftshader"
fi
echo "Using Remotion renderer flag: $GL_FLAG"

if [ "$MODE" = "preview" ]; then
  # 18 key frames covering all 11 shots (start, action, proof, climax, dawn)
  FRAMES=(0 60 220 395 510 630 780 870 950 1035 1180 1368 1448 1570 1730 1930 2135 2260)
  for f in "${FRAMES[@]}"; do
    printf -v pad "%04d" "$f"
    echo "Rendering preview still frame $f..."
    npx remotion still "$BUNDLE_DIR" Film "out/stills/p_${pad}.jpg" --frame="$f" $GL_FLAG --image-format=jpeg --jpeg-quality=90
  done

  python3 - <<'PY'
import glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob("out/stills/p_*.jpg"))
cols, rows = 6, 3
tw, th = 270, 480
sheet = Image.new("RGB", (cols * tw, rows * th), (16, 20, 28))
draw = ImageDraw.Draw(sheet)
for idx, fp in enumerate(files[:cols * rows]):
    im = Image.open(fp).resize((tw, th), Image.Resampling.LANCZOS)
    x = (idx % cols) * tw
    y = (idx // cols) * th
    sheet.paste(im, (x, y))
    label = os.path.basename(fp).replace("p_", "f").replace(".jpg", "")
    draw.rectangle([x + 6, y + 6, x + 78, y + 28], fill=(0, 0, 0))
    draw.text((x + 12, y + 10), label, fill=(255, 255, 255))
sheet.save("out/preview_sheet.jpg", quality=92)
print("Saved out/preview_sheet.jpg")
PY
  echo "PREVIEW READY: out/preview_sheet.jpg"
else
  OUT_MP4="out/Gallipoli_DripRifle_Mahendran_v1.mp4"
  npx remotion render "$BUNDLE_DIR" Film "$OUT_MP4" $GL_FLAG --crf=17 --codec=h264 --audio-codec=aac --audio-bitrate=256k
  ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name -of default=noprint_wrappers=1 "$OUT_MP4"
  echo "FINAL RENDER READY: $OUT_MP4"
fi
