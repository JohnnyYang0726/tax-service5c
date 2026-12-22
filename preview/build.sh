#!/usr/bin/env bash
# 供獨立 Pages 專案使用。根目錄 preview，指令 bash build.sh，輸出 dist。
# 僅建置預覽檔案，不執行部署，不讀取正式 Worker 設定。
set -euo pipefail
cd "$(dirname "$0")/.."
branch="${CF_PAGES_BRANCH:-${GITHUB_REF_NAME:-$(git branch --show-current)}}"
if [[ "$branch" != feat/unified-layout-preview ]]; then
  echo "拒絕建置非指定預覽分支 $branch" >&2
  exit 1
fi
dest=preview/dist
mkdir "$dest"
# 取出網站檔案，排除 GitHub Pages 的 CNAME 和正式訪客統計串接。
unzip -q browser-download-20261219T125314.785192996Z-1-tax-github-pages.zip -d "$dest" -x CNAME
cp Gemini_Generated_Image_5cc4f0988146fd47.jpeg "$dest/hero-accountant.jpg"
grep -q 'class="nb-home"' "$dest/index.html"
grep -q 'color-scheme:light' "$dest/index.html"
if grep -q 'unified-theme' "$dest/index.html"; then echo '預覽仍含深色切換' >&2; exit 1; fi
test -s "$dest/index.html"
for file in CNAME _worker.js .env .git wrangler.toml wrangler.jsonc; do
  if [[ -e "$dest/$file" ]]; then echo "非預覽檔案 $file" >&2; exit 1; fi
done
if find "$dest" -type l -print -quit | grep -q .; then echo '輸出含符號連結' >&2; exit 1; fi
printf '\n/*\n  X-Robots-Tag: noindex, nofollow\n' >> "$dest/_headers"
