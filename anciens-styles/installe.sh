#!/usr/bin/env bash
# Installe les outils sur l'ordinateur de GitHub (jamais sur le Chromebook).
set -euo pipefail
S="${SKILLS:-/tmp/skills}"; V=e225238a715e5533c0c8f1579eb159a2b849760a
sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends ffmpeg fonts-montserrat
npm ci --silent --no-audit --no-fund
npx playwright-core install --with-deps chromium >/dev/null
git init -q "$S"; git -C "$S" fetch -q --depth 1 https://github.com/artemnovitckii/claude-animation-skills.git "$V"; git -C "$S" checkout -q FETCH_HEAD
(cd "$S/kit" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --silent --no-audit --no-fund)
mkdir -p "$S/kit/vendor"; curl -fsSL --retry 3 -o "$S/kit/vendor/gsap.min.js" https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js
